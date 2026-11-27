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
import { checkContent } from './checks';
import {
	KEBAB,
	PUBLICATIONS_FILE,
	SERVICES_FILE,
	SITE_FILE,
	SKILLS_FILE,
	TESTIMONIALS_FILE,
	TIMELINE_FILE,
	deepDiveFile,
	newestFirst,
	projectFile
} from './paths';
import { readContentFiles, type ContentFiles } from './read';

export { newestFirst } from './paths';
export type { ContentFiles } from './read';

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
	return parseYamlFile(SiteSchema, SITE_FILE, text);
}

export function parseSkills(text: string): Parsed<Skill[]> {
	return parseYamlFile(SkillsSchema, SKILLS_FILE, text);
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

/** Featured projects first, then by `order`. */
export function sortProjects(projects: Project[]): Project[] {
	return [...projects].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
}

/** Newest `period.start` year first. */
export function sortJamEntries(jamEntries: JamEntry[]): JamEntry[] {
	return [...jamEntries].sort(newestFirst((jam) => jam.period.start));
}

/** Newest `year` first. */
export function sortPublications(publications: Publication[]): Publication[] {
	return [...publications].sort(newestFirst((publication) => publication.year));
}

/** Newest `period.start` year first. */
export function sortTimeline(timeline: TimelineEntry[]): TimelineEntry[] {
	return [...timeline].sort(newestFirst((entry) => entry.period.start));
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
	if (skills) problems.push(...checkContent(content, files.research));

	if (problems.length || !site) {
		throw new Error(`Content has ${problems.length} problem(s):\n${problems.join('\n')}`);
	}
	return content;
}

let cache: Content | undefined;

/** Loads and checks `src/content/` once per process. Pages use the accessors; this is exported for tests. */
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

/** The default preview picture's source: the first Featured project's cover. The build checks that one exists. */
export function getDefaultCover(): { slug: string; src: string; alt: string } {
	const [first] = getFeaturedProjects();
	return { slug: first.slug, src: first.cover.src, alt: first.cover.alt };
}

/** The Project fields a card and the Work filter need, as plain data a server load can return. Skill tags arrive resolved to `{ id, label }`. */
export function toCard(project: Project) {
	const resolve = (ids: string[]) => ids.map((id) => ({ id, label: getSkillLabel(id) }));
	return {
		slug: project.slug,
		title: project.title,
		pitch: project.pitch,
		role: project.role,
		period: project.period,
		status: project.status,
		type: project.type,
		accent: project.accent,
		skills: resolve(project.skills),
		links: project.links,
		cover: project.cover,
		contributions: project.contributions.map(({ text, skills }) => ({
			text,
			skills: resolve(skills)
		}))
	};
}

/** The Jam entry fields a row shows, as plain data a server load can return. */
export function toJamRow(jam: JamEntry) {
	return {
		slug: jam.slug,
		title: jam.title,
		pitch: jam.pitch,
		period: jam.period,
		skills: jam.skills,
		links: jam.links
	};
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

export function getDeepDives(projectSlug?: string): DeepDive[] {
	const { deepDives } = loadContent();
	return projectSlug === undefined
		? Object.values(deepDives).flat()
		: (deepDives[projectSlug] ?? []);
}

export function tryGetDeepDive(projectSlug: string, slug: string): DeepDive | undefined {
	return getDeepDives(projectSlug).find((deepDive) => deepDive.slug === slug);
}

/** The label of a Skill tag. Throws on an unknown id: the build's reference checks guarantee it resolves. */
export function getSkillLabel(id: string): string {
	const skill = getSkills().find((candidate) => candidate.id === id);
	if (!skill) throw new Error(`Unknown Skill tag "${id}"`);
	return skill.label;
}

/** The title of a Project. Throws on an unknown slug: the build's reference checks guarantee it resolves. */
export function getProjectTitle(slug: string): string {
	const project = tryGetProject(slug);
	if (!project) throw new Error(`Unknown Project slug "${slug}"`);
	return project.title;
}

export function getTestimonials(): Testimonial[] {
	return loadContent().testimonials;
}
