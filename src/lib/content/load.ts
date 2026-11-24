import * as v from 'valibot';
import { parse as parseYaml } from 'yaml';
import {
	DeepDiveSchema,
	JamEntrySchema,
	ProjectSchema,
	PublicationsSchema,
	ServicesSchema,
	SiteSchema,
	SkillsSchema,
	TestimonialsSchema,
	TimelineSchema,
	type DeepDive,
	type JamEntry,
	type Project,
	type Publication,
	type Service,
	type Site,
	type Skill,
	type Testimonial,
	type TimelineEntry
} from './schemas';

/** One problem line: `<file>: <field>: <reason>`. */
export type Problem = string;

export interface Parsed<T> {
	value?: T;
	problems: Problem[];
}

export interface Content {
	site: Site;
	skills: Skill[];
	projects: Project[];
	jamEntries: JamEntry[];
	deepDives: Record<string, DeepDive[]>;
	publications: Publication[];
	timeline: TimelineEntry[];
	services: Service[];
	testimonials: Testimonial[];
}

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const PUBLICATIONS_FILE = 'src/content/publications.yaml';
const TIMELINE_FILE = 'src/content/timeline.yaml';
const SERVICES_FILE = 'src/content/services.yaml';
const TESTIMONIALS_FILE = 'src/content/testimonials.yaml';

const projectFile = (slug: string) => `src/content/projects/${slug}/index.md`;
const deepDiveFile = (projectSlug: string, slug: string) =>
	`src/content/projects/${projectSlug}/${slug}.md`;

function toProblems(file: string, issues: v.BaseIssue<unknown>[]): Problem[] {
	return issues.map((issue) => `${file}: ${v.getDotPath(issue) ?? '(root)'}: ${issue.message}`);
}

function parseWith<T>(schema: v.GenericSchema<unknown, T>, file: string, data: unknown): Parsed<T> {
	const result = v.safeParse(schema, data);
	return result.success
		? { value: result.output, problems: [] }
		: { problems: toProblems(file, result.issues) };
}

/**
 * Parses one Project folder's `index.md` frontmatter. Returns a Project, or a Jam entry when
 * `status` is `jam`. `mediaPaths` holds the folder's media files as `media/<file>`.
 */
export function parseProject(
	slug: string,
	data: unknown,
	mediaPaths: ReadonlySet<string>
): Parsed<{ project?: Project; jamEntry?: JamEntry }> {
	const file = projectFile(slug);
	const problems: Problem[] = [];
	if (!KEBAB.test(slug)) problems.push(`${file}: (folder): Project slug must be kebab-case`);

	const isJam = (data as { status?: unknown } | null)?.status === 'jam';
	if (isJam) {
		const jam = parseWith(JamEntrySchema, file, data);
		problems.push(...jam.problems);
		return problems.length || !jam.value
			? { problems }
			: { value: { jamEntry: { ...jam.value, slug } }, problems };
	}

	const parsed = parseWith(ProjectSchema, file, data);
	problems.push(...parsed.problems);
	if (!parsed.value) return { problems };

	const missing = (src: string) => !mediaPaths.has(src);
	if (missing(parsed.value.cover.src)) {
		problems.push(`${file}: cover.src: file ${parsed.value.cover.src} does not exist`);
	}
	parsed.value.media.forEach((media, i) => {
		if (missing(media.src))
			problems.push(`${file}: media.${i}.src: file ${media.src} does not exist`);
	});

	return problems.length
		? { problems }
		: { value: { project: { ...parsed.value, slug } }, problems };
}

export function parseDeepDive(projectSlug: string, slug: string, data: unknown): Parsed<DeepDive> {
	const parsed = parseWith(DeepDiveSchema, deepDiveFile(projectSlug, slug), data);
	return parsed.value
		? { value: { ...parsed.value, slug, projectSlug }, problems: [] }
		: { problems: parsed.problems };
}

function parseYamlFile<T>(
	schema: v.GenericSchema<unknown, T>,
	file: string,
	text: string
): Parsed<T> {
	let data: unknown;
	try {
		data = parseYaml(text);
	} catch (error) {
		return { problems: [`${file}: (file): invalid YAML: ${(error as Error).message}`] };
	}
	return parseWith(schema, file, data);
}

export function parseSite(text: string): Parsed<Site> {
	return parseYamlFile(SiteSchema, 'src/content/site.yaml', text);
}

export function parseSkills(text: string): Parsed<Skill[]> {
	const file = 'src/content/skills.yaml';
	const parsed = parseYamlFile(SkillsSchema, file, text);
	if (!parsed.value) return parsed;

	const seen = new Set<string>();
	const problems: Problem[] = [];
	parsed.value.forEach((skill, i) => {
		if (seen.has(skill.id)) problems.push(`${file}: ${i}.id: duplicate Skill tag id "${skill.id}"`);
		seen.add(skill.id);
	});
	return problems.length ? { problems } : parsed;
}

export function parsePublications(text: string): Parsed<Publication[]> {
	return parseYamlFile(PublicationsSchema, PUBLICATIONS_FILE, text);
}

export function parseTimeline(text: string): Parsed<TimelineEntry[]> {
	return parseYamlFile(TimelineSchema, TIMELINE_FILE, text);
}

export function parseServices(text: string): Parsed<Service[]> {
	return parseYamlFile(ServicesSchema, SERVICES_FILE, text);
}

export function parseTestimonials(text: string): Parsed<Testimonial[]> {
	return parseYamlFile(TestimonialsSchema, TESTIMONIALS_FILE, text);
}

/**
 * Checks that every Skill tag exists, every Contribution's Deep dive exists, Publication Project
 * slugs and PDFs exist (`researchFiles` = file names in `src/content/research/`), and ids are unique.
 */
export function checkReferences(
	content: Content,
	researchFiles: ReadonlySet<string> = new Set()
): Problem[] {
	const known = new Set(content.skills.map((skill) => skill.id));
	const problems: Problem[] = [];
	const checkTags = (file: string, field: string, tags: string[]) =>
		tags.forEach((tag, i) => {
			if (!known.has(tag)) problems.push(`${file}: ${field}.${i}: unknown Skill tag "${tag}"`);
		});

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
	for (const deepDives of Object.values(content.deepDives)) {
		for (const deepDive of deepDives) {
			checkTags(deepDiveFile(deepDive.projectSlug, deepDive.slug), 'skills', deepDive.skills);
		}
	}

	const projectSlugs = new Set(content.projects.map((project) => project.slug));
	const seenPublications = new Set<string>();
	content.publications.forEach((publication, i) => {
		if (seenPublications.has(publication.id)) {
			problems.push(`${PUBLICATIONS_FILE}: ${i}.id: duplicate Publication id "${publication.id}"`);
		}
		seenPublications.add(publication.id);
		if (publication.project && !projectSlugs.has(publication.project)) {
			problems.push(
				`${PUBLICATIONS_FILE}: ${i}.project: unknown Project slug "${publication.project}"`
			);
		}
		if (publication.pdf && !researchFiles.has(publication.pdf)) {
			problems.push(
				`${PUBLICATIONS_FILE}: ${i}.pdf: file ${publication.pdf} does not exist in src/content/research/`
			);
		}
	});
	const seenTimeline = new Set<string>();
	content.timeline.forEach((entry, i) => {
		if (seenTimeline.has(entry.id)) {
			problems.push(`${TIMELINE_FILE}: ${i}.id: duplicate Timeline entry id "${entry.id}"`);
		}
		seenTimeline.add(entry.id);
	});

	const publicationIds = new Set(content.publications.map((publication) => publication.id));
	const seenServices = new Set<string>();
	content.services.forEach((service, i) => {
		if (seenServices.has(service.id)) {
			problems.push(`${SERVICES_FILE}: ${i}.id: duplicate Service id "${service.id}"`);
		}
		seenServices.add(service.id);
		service.projects.forEach((slug, j) => {
			if (!projectSlugs.has(slug)) {
				problems.push(`${SERVICES_FILE}: ${i}.projects.${j}: unknown Project slug "${slug}"`);
			}
		});
		(service.publications ?? []).forEach((id, j) => {
			if (!publicationIds.has(id)) {
				problems.push(`${SERVICES_FILE}: ${i}.publications.${j}: unknown Publication id "${id}"`);
			}
		});
		if (service.skill && !known.has(service.skill)) {
			problems.push(`${SERVICES_FILE}: ${i}.skill: unknown Skill tag "${service.skill}"`);
		}
	});
	content.testimonials.forEach((testimonial, i) => {
		if (testimonial.project && !projectSlugs.has(testimonial.project)) {
			problems.push(
				`${TESTIMONIALS_FILE}: ${i}.project: unknown Project slug "${testimonial.project}"`
			);
		}
	});
	return problems;
}

/** Featured projects first, then by `order`. */
export function sortProjects(projects: Project[]): Project[] {
	return [...projects].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
}

/** Newest `period.start` first. */
export function sortJamEntries(jamEntries: JamEntry[]): JamEntry[] {
	return [...jamEntries].sort((a, b) => b.period.start.localeCompare(a.period.start));
}

/** Newest `published` first. */
export function sortPublications(publications: Publication[]): Publication[] {
	return [...publications].sort((a, b) => b.published.localeCompare(a.published));
}

/** Newest `period.start` first. */
export function sortTimeline(timeline: TimelineEntry[]): TimelineEntry[] {
	return [...timeline].sort((a, b) => b.period.start.localeCompare(a.period.start));
}

export interface ContentFiles {
	/** Project slug → `index.md` frontmatter. */
	projects: Record<string, unknown>;
	/** Project slug → Deep dive slug → frontmatter. */
	deepDives: Record<string, Record<string, unknown>>;
	/** Project slug → media paths as `media/<file>`. */
	media: Record<string, Set<string>>;
	site: string;
	skills: string;
	publications: string;
	timeline: string;
	services: string;
	testimonials: string;
	/** File names in `src/content/research/`. */
	research: Set<string>;
}

/** Parses and checks every content file, collecting all problems before throwing. */
export function buildContent(files: ContentFiles): Content {
	const problems: Problem[] = [];
	const collect = <T>(parsed: Parsed<T>) => {
		problems.push(...parsed.problems);
		return parsed.value;
	};

	const site = collect(parseSite(files.site));
	const skills = collect(parseSkills(files.skills));
	const publications = collect(parsePublications(files.publications));
	const timeline = collect(parseTimeline(files.timeline));
	const services = collect(parseServices(files.services));
	const testimonials = collect(parseTestimonials(files.testimonials));
	const projects: Project[] = [];
	const jamEntries: JamEntry[] = [];
	for (const [slug, data] of Object.entries(files.projects)) {
		const parsed = collect(parseProject(slug, data, files.media[slug] ?? new Set()));
		if (parsed?.project) projects.push(parsed.project);
		if (parsed?.jamEntry) jamEntries.push(parsed.jamEntry);
	}
	const deepDives: Record<string, DeepDive[]> = {};
	for (const [projectSlug, bySlug] of Object.entries(files.deepDives)) {
		for (const [slug, data] of Object.entries(bySlug)) {
			const deepDive = collect(parseDeepDive(projectSlug, slug, data));
			if (deepDive) (deepDives[projectSlug] ??= []).push(deepDive);
		}
	}

	const content: Content = {
		site: site as Site,
		skills: skills ?? [],
		projects: sortProjects(projects),
		jamEntries: sortJamEntries(jamEntries),
		deepDives,
		publications: sortPublications(publications ?? []),
		timeline: sortTimeline(timeline ?? []),
		services: services ?? [],
		testimonials: testimonials ?? []
	};
	// Skip only when skills.yaml failed to parse (already reported), not when it is empty.
	if (skills) problems.push(...checkReferences(content, files.research));

	if (problems.length || !site) {
		throw new Error(`Content has ${problems.length} problem(s):\n${problems.join('\n')}`);
	}
	return content;
}

const PROJECT_PATH = /^\/src\/content\/projects\/([^/]+)\/(?:media\/)?([^/]+)$/;

function readContentFiles(): ContentFiles {
	const markdown = import.meta.glob<Record<string, unknown> | undefined>(
		'/src/content/projects/*/*.md',
		{ query: '?metadata', import: 'metadata', eager: true }
	);
	const mediaFiles = import.meta.glob('/src/content/projects/*/media/*');
	const researchFiles = import.meta.glob('/src/content/research/*');
	const yamlFiles = import.meta.glob<string>('/src/content/*.yaml', {
		query: '?raw',
		import: 'default',
		eager: true
	});

	const files: ContentFiles = {
		projects: {},
		deepDives: {},
		media: {},
		site: yamlFiles['/src/content/site.yaml'] ?? '',
		skills: yamlFiles['/src/content/skills.yaml'] ?? '',
		publications: yamlFiles['/src/content/publications.yaml'] ?? '',
		timeline: yamlFiles['/src/content/timeline.yaml'] ?? '',
		services: yamlFiles['/src/content/services.yaml'] ?? '',
		testimonials: yamlFiles['/src/content/testimonials.yaml'] ?? '',
		research: new Set()
	};
	for (const [path, metadata] of Object.entries(markdown)) {
		const [, projectSlug, fileName] = path.match(PROJECT_PATH) ?? [];
		const slug = fileName.replace(/\.md$/, '');
		if (slug === 'index') files.projects[projectSlug] = metadata ?? {};
		else (files.deepDives[projectSlug] ??= {})[slug] = metadata ?? {};
	}
	for (const path of Object.keys(researchFiles)) {
		files.research.add(path.slice(path.lastIndexOf('/') + 1));
	}
	for (const path of Object.keys(mediaFiles)) {
		const [, projectSlug, fileName] = path.match(PROJECT_PATH) ?? [];
		(files.media[projectSlug] ??= new Set()).add(`media/${fileName}`);
	}
	return files;
}

let cache: Content | undefined;

/** Loads and checks `src/content/` once per process. */
export function loadContent(): Content {
	cache ??= buildContent(readContentFiles());
	return cache;
}

export function getSite(): Site {
	return loadContent().site;
}

export function getSkills(): Skill[] {
	return loadContent().skills;
}

export function getProjects(): Project[] {
	return loadContent().projects;
}

export function getFeaturedProjects(): Project[] {
	return getProjects().filter((project) => project.featured);
}

export function tryGetProject(slug: string): Project | undefined {
	return getProjects().find((project) => project.slug === slug);
}

export function getJamEntries(): JamEntry[] {
	return loadContent().jamEntries;
}

export function getPublications(): Publication[] {
	return loadContent().publications;
}

export function getTimeline(): TimelineEntry[] {
	return loadContent().timeline;
}

export function getServices(): Service[] {
	return loadContent().services;
}

export function getTestimonials(): Testimonial[] {
	return loadContent().testimonials;
}
