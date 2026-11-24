import { describe, expect, it } from 'vitest';
import {
	buildContent,
	checkReferences,
	parseSite,
	parsePublications,
	parseServices,
	parseTestimonials,
	parseSkills,
	parseTimeline,
	sortJamEntries,
	sortProjects,
	sortPublications,
	sortTimeline,
	type Content
} from './load';
import type {
	JamEntry,
	Project,
	Publication,
	Service,
	Testimonial,
	TimelineEntry
} from './schemas';
import {
	contentFiles,
	jamData,
	mediaPaths,
	projectData,
	publicationData,
	serviceData,
	siteYaml,
	testimonialData,
	timelineData
} from './test-fixtures/content';

const project = (slug: string, overrides: Record<string, unknown> = {}) =>
	({ ...projectData(overrides), slug }) as Project;
const publication = (overrides: Record<string, unknown> = {}) =>
	publicationData(overrides) as unknown as Publication;
const service = (overrides: Record<string, unknown> = {}) =>
	serviceData(overrides) as unknown as Service;
const testimonial = (overrides: Record<string, unknown> = {}) =>
	testimonialData(overrides) as unknown as Testimonial;
const entry = (overrides: Record<string, unknown> = {}) =>
	timelineData(overrides) as unknown as TimelineEntry;
const jam = (slug: string, start: string) => ({ ...jamData, period: { start }, slug }) as JamEntry;

function content(overrides: Partial<Content> = {}): Content {
	return {
		site: parseSite(siteYaml).value!,
		skills: [{ id: 'godot', label: 'Godot', group: 'Game Development' }],
		projects: [project('fixture-game')],
		jamEntries: [],
		deepDives: {},
		publications: [],
		timeline: [],
		services: [],
		testimonials: [],
		...overrides
	};
}

describe('content loading', () => {
	it('checkReferences reports unknown Skill tags with file and field', () => {
		const problems = checkReferences(
			content({
				projects: [
					project('fixture-game', {
						contributions: [{ text: 'Built it.', skills: ['godot', 'godto'] }]
					})
				]
			})
		);
		expect(problems).toEqual([
			'src/content/projects/fixture-game/index.md: contributions.0.skills.1: unknown Skill tag "godto"'
		]);
	});

	it('checkReferences reports a missing Deep dive reference', () => {
		const problems = checkReferences(
			content({
				projects: [
					project('fixture-game', {
						contributions: [{ text: 'Built it.', skills: ['godot'], deepDive: 'netcode' }]
					})
				]
			})
		);
		expect(problems).toEqual([
			'src/content/projects/fixture-game/index.md: contributions.0.deepDive: no Deep dive "netcode.md" in this Project folder'
		]);
	});

	it('checkReferences reports unknown Skill tags in Jam entries and Deep dives', () => {
		const problems = checkReferences(
			content({
				jamEntries: [jam('jam-game', '2023-04')],
				deepDives: {
					'fixture-game': [
						{
							title: 'Netcode',
							summary: 'How sync works.',
							published: '2026-10-05',
							skills: ['netcode'],
							slug: 'netcode',
							projectSlug: 'fixture-game'
						}
					]
				}
			})
		);
		expect(problems).toEqual([
			'src/content/projects/jam-game/index.md: skills.0: unknown Skill tag "unity"',
			'src/content/projects/fixture-game/netcode.md: skills.0: unknown Skill tag "netcode"'
		]);
	});

	it('returns sorted content when every file is valid', () => {
		const result = buildContent(
			contentFiles({
				projects: {
					'fixture-game': projectData(),
					'featured-game': projectData({ featured: true, order: 5 }),
					'jam-game': { ...jamData }
				},
				media: { 'fixture-game': mediaPaths, 'featured-game': mediaPaths }
			})
		);
		expect(result.projects.map((p) => p.slug)).toEqual(['featured-game', 'fixture-game']);
		expect(result.jamEntries.map((j) => j.slug)).toEqual(['jam-game']);
		expect(result.site.bio).toBe('A bio.');
	});

	it('still checks Skill tags when skills.yaml is an empty list', () => {
		expect(() => buildContent(contentFiles({ skills: '[]' }))).toThrow(
			'src/content/projects/fixture-game/index.md: skills.0: unknown Skill tag "godot"'
		);
	});

	it('reports every problem, not only the first', () => {
		const files = contentFiles({
			projects: {
				'fixture-game': projectData({ accent: 'blue', skills: ['nope'] }),
				Bad_Slug: { ...jamData }
			},
			site: siteYaml.replace('jobs: open', 'jobs: maybe')
		});
		let message = '';
		try {
			buildContent(files);
		} catch (error) {
			message = (error as Error).message;
		}
		expect(message).toContain('src/content/site.yaml: availability.jobs:');
		expect(message).toContain('src/content/projects/fixture-game/index.md: accent:');
		expect(message).toContain('src/content/projects/Bad_Slug/index.md: (folder):');
	});

	it('sorts Featured projects first, then by order, and Jam entries newest first', () => {
		const projects = sortProjects([
			project('c', { order: 1 }),
			project('b', { order: 2, featured: true }),
			project('a', { order: 1, featured: true }),
			project('d', { order: 0 })
		]);
		expect(projects.map((p) => p.slug)).toEqual(['a', 'b', 'd', 'c']);

		const jams = sortJamEntries([
			jam('old', '2019-03'),
			jam('new', '2023-11'),
			jam('mid', '2021-07')
		]);
		expect(jams.map((j) => j.slug)).toEqual(['new', 'mid', 'old']);
	});

	it('parseSite refuses an unknown Availability value', () => {
		const result = parseSite(siteYaml.replace('freelance: available', 'freelance: sometimes'));
		expect(result.problems).toEqual([
			'src/content/site.yaml: availability.freelance: must be available, limited or booked'
		]);
	});

	it('parseSite refuses a url ending in /', () => {
		const result = parseSite(siteYaml.replace(/^url: .*/m, 'url: https://example.com/'));
		expect(result.problems).toEqual(['src/content/site.yaml: url: must not end with /']);
	});

	it('parseSite refuses a non-UUID contact formKey', () => {
		const result = parseSite(siteYaml.replace(/formKey: .*/, 'formKey: nope'));
		expect(result.problems).toEqual(['src/content/site.yaml: contact.formKey: must be a UUID']);
	});

	it('parseSite requires bio, engines and research', () => {
		const text = siteYaml.replace(/^(bio|engines|research):.*\n/gm, '');
		const fields = parseSite(text).problems.map((problem) => problem.split(': ')[1]);
		expect(fields).toEqual(expect.arrayContaining(['bio', 'engines', 'research']));
	});

	it('parseSite accepts a researchIntro', () => {
		const result = parseSite(siteYaml.replace(/^(research:.*\n)/m, '$1researchIntro: An intro.\n'));
		expect(result.problems).toEqual([]);
		expect(result.value?.researchIntro).toBe('An intro.');
	});

	it('parseSite accepts a site without researchIntro', () => {
		const result = parseSite(siteYaml);
		expect(result.problems).toEqual([]);
		expect(result.value?.researchIntro).toBeUndefined();
	});

	it('parseSite refuses non-https links', () => {
		const result = parseSite(siteYaml.replace('https://github.com', 'http://github.com'));
		expect(result.problems).toEqual(['src/content/site.yaml: links.0.url: must be an https: URL']);
	});

	it('parseSkills refuses ids that are not kebab-case', () => {
		const result = parseSkills('- { id: Game_Dev, label: Game dev, group: Game Development }');
		expect(result.problems).toEqual(['src/content/skills.yaml: 0.id: must be a kebab-case id']);
	});

	it('parseSkills refuses duplicate ids', () => {
		const result = parseSkills(`
- { id: godot, label: Godot, group: Game Development }
- { id: godot, label: Godot again, group: Game Development }
`);
		expect(result.problems).toEqual([
			'src/content/skills.yaml: 1.id: duplicate Skill tag id "godot"'
		]);
	});

	it('checkReferences reports an unknown Publication project slug', () => {
		const problems = checkReferences(
			content({ publications: [publication({ pdf: undefined, project: 'nope' })] })
		);
		expect(problems).toEqual([
			'src/content/publications.yaml: 0.project: unknown Project slug "nope"'
		]);
	});

	it('checkReferences reports a missing Publication PDF', () => {
		const publications = [publication()];
		expect(checkReferences(content({ publications }), new Set(['fixture-paper.pdf']))).toEqual([]);
		expect(checkReferences(content({ publications }), new Set())).toEqual([
			'src/content/publications.yaml: 0.pdf: file fixture-paper.pdf does not exist in src/content/research/'
		]);
	});

	it('checkReferences reports duplicate Publication and Timeline entry ids', () => {
		const problems = checkReferences(
			content({
				publications: [publication({ pdf: undefined }), publication({ pdf: undefined })],
				timeline: [entry(), entry()]
			})
		);
		expect(problems).toEqual([
			'src/content/publications.yaml: 1.id: duplicate Publication id "fixture-paper"',
			'src/content/timeline.yaml: 1.id: duplicate Timeline entry id "fixture-phd"'
		]);
	});

	it('reports a missing publications.yaml and timeline.yaml', () => {
		expect(() => buildContent(contentFiles({ publications: '' }))).toThrow(
			'src/content/publications.yaml: (root)'
		);
		expect(() => buildContent(contentFiles({ timeline: '' }))).toThrow(
			'src/content/timeline.yaml: (root)'
		);
	});

	it('reports invalid Publication and Timeline items by index and field', () => {
		expect(parsePublications('- { id: Bad }').problems).toContain(
			'src/content/publications.yaml: 0.id: must be a kebab-case id'
		);
		expect(parseTimeline('- { id: ok, kind: job }').problems).toContain(
			'src/content/timeline.yaml: 0.kind: must be phd, scholarship, teaching, student-group or education'
		);
	});

	it('builds Publications and Timeline entries from YAML, newest first', () => {
		const result = buildContent(
			contentFiles({
				publications: `
- { id: old, title: T, venue: V, published: 2020-01, authors: [A], doi: "https://doi.org/1" }
- { id: new, title: T, venue: V, published: "2024-03", authors: [A], doi: "https://doi.org/2" }
`.replace('2020-01', '"2020-01"'),
				timeline: `
- { id: a, title: T, organisation: O, kind: phd, period: { start: "2019-01" }, summary: S }
- { id: b, title: T, organisation: O, kind: teaching, period: { start: "2022-09" }, summary: S }
`
			})
		);
		expect(result.publications.map((p) => p.id)).toEqual(['new', 'old']);
		expect(result.timeline.map((t) => t.id)).toEqual(['b', 'a']);
	});

	it('sorts Publications and Timeline entries newest first', () => {
		const publications = sortPublications([
			publication({ id: 'a', published: '2021-02' }),
			publication({ id: 'b', published: '2024-11' }),
			publication({ id: 'c', published: '2022-05' })
		]);
		expect(publications.map((p) => p.id)).toEqual(['b', 'c', 'a']);

		const timeline = sortTimeline([
			entry({ id: 'a', period: { start: '2018-09' } }),
			entry({ id: 'b', period: { start: '2023-01' } }),
			entry({ id: 'c', period: { start: '2020-10' } })
		]);
		expect(timeline.map((t) => t.id)).toEqual(['b', 'c', 'a']);
	});

	it('reports invalid Service and Testimonial items by index and field', () => {
		expect(parseServices('- { id: Bad, projects: [] }').problems).toEqual(
			expect.arrayContaining([
				'src/content/services.yaml: 0.id: must be a kebab-case id',
				'src/content/services.yaml: 0.projects: needs at least one Project slug',
				'src/content/services.yaml: 0.summary: Invalid key: Expected "summary" but received undefined'
			])
		);
		expect(parseTestimonials('- { quote: "" }').problems).toContain(
			'src/content/testimonials.yaml: 0.quote: must not be empty'
		);
	});

	it('checkReferences reports a duplicate Service id', () => {
		expect(checkReferences(content({ services: [service(), service()] }))).toContain(
			'src/content/services.yaml: 1.id: duplicate Service id "fixture-service"'
		);
	});

	it('checkReferences reports an unknown Project slug in a Service', () => {
		const problems = checkReferences(
			content({ services: [service({ projects: ['fixture-game', 'nope'], publications: [] })] })
		);
		expect(problems).toEqual([
			'src/content/services.yaml: 0.projects.1: unknown Project slug "nope"'
		]);
	});

	it('checkReferences reports an unknown Publication id in a Service', () => {
		expect(checkReferences(content({ services: [service()] }))).toEqual([
			'src/content/services.yaml: 0.publications.0: unknown Publication id "fixture-paper"'
		]);
	});

	it('checkReferences reports an unknown Skill tag in a Service', () => {
		const problems = checkReferences(
			content({ services: [service({ publications: [], skill: 'nope' })] })
		);
		expect(problems).toEqual(['src/content/services.yaml: 0.skill: unknown Skill tag "nope"']);
	});

	it('checkReferences reports an unknown Project slug in a Testimonial', () => {
		expect(checkReferences(content({ testimonials: [testimonial({ project: 'nope' })] }))).toEqual([
			'src/content/testimonials.yaml: 0.project: unknown Project slug "nope"'
		]);
	});

	it('refuses an empty services list and a missing testimonials file, accepts testimonials []', () => {
		expect(() => buildContent(contentFiles({ services: '[]' }))).toThrow(
			'src/content/services.yaml: (root): needs at least one Service'
		);
		expect(() => buildContent(contentFiles({ testimonials: '' }))).toThrow(
			'src/content/testimonials.yaml: (root)'
		);
		expect(buildContent(contentFiles({ testimonials: '[]' })).testimonials).toEqual([]);
	});
});
