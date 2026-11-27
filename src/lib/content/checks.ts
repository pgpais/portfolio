import type { Content, Problem } from './load';
import type { Project } from './schemas';
import {
	KEBAB,
	PDF_EXTENSIONS,
	PUBLICATIONS_FILE,
	SERVICES_FILE,
	SKILLS_FILE,
	TESTIMONIALS_FILE,
	TIMELINE_FILE,
	deepDiveFile,
	extensionOf,
	mediaType,
	projectFile
} from './paths';

/** One problem per repeated id: `<file>: <index>.<field>: duplicate <label> id "<id>"`. */
export function uniqueIds(
	file: string,
	field: string,
	ids: readonly string[],
	label: string
): Problem[] {
	const seen = new Set<string>();
	const problems: Problem[] = [];
	ids.forEach((id, i) => {
		if (seen.has(id)) problems.push(`${file}: ${i}.${field}: duplicate ${label} id "${id}"`);
		seen.add(id);
	});
	return problems;
}

/** A problem when `id` is not in `known`: `<file>: <field>: unknown <label> "<id>"`; none otherwise. */
export function knownId(
	file: string,
	field: string,
	id: string,
	known: ReadonlySet<string>,
	label: string
): Problem[] {
	return known.has(id) ? [] : [`${file}: ${field}: unknown ${label} "${id}"`];
}

/**
 * Checks that every Skill tag exists, every Contribution's Deep dive exists, Publication Project
 * slugs and PDFs exist (`researchFiles` = file names in `src/content/research/`), and Service and
 * Testimonial references resolve.
 */
export function checkReferences(
	content: Content,
	researchFiles: ReadonlySet<string> = new Set()
): Problem[] {
	const skillIds = new Set(content.skills.map((skill) => skill.id));
	const projectSlugs = new Set(content.projects.map((project) => project.slug));
	const publicationIds = new Set(content.publications.map((publication) => publication.id));
	const problems: Problem[] = [];
	const checkTags = (file: string, field: string, tags: string[]) =>
		tags.forEach((tag, i) =>
			problems.push(...knownId(file, `${field}.${i}`, tag, skillIds, 'Skill tag'))
		);

	for (const project of content.projects) {
		const file = projectFile(project.slug);
		checkTags(file, 'skills', project.skills);
		const deepDives = new Set((content.deepDives[project.slug] ?? []).map((d) => d.slug));
		project.contributions.forEach((contribution, i) => {
			checkTags(file, `contributions.${i}.skills`, contribution.skills);
			if (contribution.deepDive && !deepDives.has(contribution.deepDive)) {
				problems.push(
					`${file}: contributions.${i}.deepDive: no Deep dive "${contribution.deepDive}.md" in this Project folder`
				);
			}
		});
	}
	for (const jam of content.jamEntries) checkTags(projectFile(jam.slug), 'skills', jam.skills);
	for (const deepDive of Object.values(content.deepDives).flat()) {
		checkTags(deepDiveFile(deepDive.projectSlug, deepDive.slug), 'skills', deepDive.skills);
	}

	content.publications.forEach((publication, i) => {
		if (publication.project) {
			problems.push(
				...knownId(
					PUBLICATIONS_FILE,
					`${i}.project`,
					publication.project,
					projectSlugs,
					'Project slug'
				)
			);
		}
		if (publication.pdf && !researchFiles.has(publication.pdf)) {
			problems.push(
				`${PUBLICATIONS_FILE}: ${i}.pdf: file ${publication.pdf} does not exist in src/content/research/`
			);
		}
	});
	content.services.forEach((service, i) => {
		service.projects.forEach((slug, j) =>
			problems.push(
				...knownId(SERVICES_FILE, `${i}.projects.${j}`, slug, projectSlugs, 'Project slug')
			)
		);
		(service.publications ?? []).forEach((id, j) =>
			problems.push(
				...knownId(SERVICES_FILE, `${i}.publications.${j}`, id, publicationIds, 'Publication id')
			)
		);
		if (service.skill) {
			problems.push(...knownId(SERVICES_FILE, `${i}.skill`, service.skill, skillIds, 'Skill tag'));
		}
	});
	content.testimonials.forEach((testimonial, i) => {
		if (testimonial.project) {
			problems.push(
				...knownId(
					TESTIMONIALS_FILE,
					`${i}.project`,
					testimonial.project,
					projectSlugs,
					'Project slug'
				)
			);
		}
	});
	return problems;
}

/** Checks that each file the content names has a type the site serves, and that `media` does not repeat the cover. */
export function checkFiles(content: Content): Problem[] {
	const problems: Problem[] = [];
	for (const project of content.projects) {
		const file = projectFile(project.slug);
		if (mediaType(project.cover.src) !== 'image') {
			problems.push(
				`${file}: cover.src: .${extensionOf(project.cover.src)} is not a served image type`
			);
		}
		project.media.forEach((media, i) => {
			if (!mediaType(media.src)) {
				problems.push(`${file}: media.${i}.src: .${extensionOf(media.src)} is not a served type`);
			}
			if (media.src === project.cover.src) {
				problems.push(`${file}: media.${i}.src: the cover is added to the gallery automatically`);
			}
		});
	}
	content.publications.forEach((publication, i) => {
		if (publication.pdf && !PDF_EXTENSIONS.has(extensionOf(publication.pdf))) {
			problems.push(`${PUBLICATIONS_FILE}: ${i}.pdf: ${publication.pdf} is not a .pdf file`);
		}
	});
	return problems;
}

/**
 * The reason a Project's `status` and `period.end` disagree, or `undefined` when they agree: an
 * in-development Project must have `end: current`, a discontinued one a year; released may have either.
 */
export function statusProblem(status: Project['status'], end: string): string | undefined {
	if (status === 'in-development' && end !== 'current') {
		return 'an in-development Project must have end: current';
	}
	if (status === 'discontinued' && end === 'current') {
		return 'a discontinued Project must have an end year, not current';
	}
	return undefined;
}

/** Checks the rules across files: a Featured project, unique ids and `order`, and no unused Skill tag. */
export function checkInvariants(content: Content): Problem[] {
	const problems: Problem[] = [];

	if (!content.projects.some((project) => project.featured)) {
		problems.push(
			'src/content/projects: (featured): a Featured project is needed for the default preview picture'
		);
	}

	for (const project of content.projects) {
		const problem = statusProblem(project.status, project.period.end);
		if (problem) problems.push(`${projectFile(project.slug)}: period.end: ${problem}`);
	}

	const orderOwners = new Map<number, string>();
	for (const project of content.projects) {
		const owner = orderOwners.get(project.order);
		if (owner) {
			problems.push(
				`${projectFile(project.slug)}: order: duplicate order ${project.order}, also used by "${owner}"`
			);
		} else {
			orderOwners.set(project.order, project.slug);
		}
	}

	for (const deepDive of Object.values(content.deepDives).flat()) {
		if (!KEBAB.test(deepDive.slug)) {
			problems.push(
				`${deepDiveFile(deepDive.projectSlug, deepDive.slug)}: (file name): Deep dive slug must be kebab-case`
			);
		}
	}

	problems.push(
		...uniqueIds(
			SKILLS_FILE,
			'id',
			content.skills.map((skill) => skill.id),
			'Skill tag'
		),
		...uniqueIds(
			PUBLICATIONS_FILE,
			'id',
			content.publications.map((p) => p.id),
			'Publication'
		),
		...uniqueIds(
			TIMELINE_FILE,
			'id',
			content.timeline.map((entry) => entry.id),
			'Timeline entry'
		),
		...uniqueIds(
			SERVICES_FILE,
			'id',
			content.services.map((service) => service.id),
			'Service'
		)
	);

	const used = new Set<string>([
		...content.projects.flatMap((project) => [
			...project.skills,
			...project.contributions.flatMap((contribution) => contribution.skills)
		]),
		...content.jamEntries.flatMap((jam) => jam.skills),
		...Object.values(content.deepDives).flatMap((list) => list.flatMap((d) => d.skills)),
		...content.services.flatMap((service) => (service.skill ? [service.skill] : []))
	]);
	content.skills.forEach((skill, i) => {
		if (!used.has(skill.id)) {
			problems.push(`${SKILLS_FILE}: ${i}.id: Skill tag "${skill.id}" is not used`);
		}
	});

	return problems;
}

/** Every check that runs on parsed content. */
export function checkContent(content: Content, researchFiles: ReadonlySet<string>): Problem[] {
	return [
		...checkReferences(content, researchFiles),
		...checkFiles(content),
		...checkInvariants(content)
	];
}
