import { describe, expect, it, vi } from 'vitest';
import {
	buildContent,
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
	getDeepDives,
	getDefaultCover,
	getFeaturedProjects,
	getProjectTitle,
	getSkillLabel,
	newestFirst,
	toCard,
	toJamRow,
	tryGetDeepDive
} from './load';
import type { JamEntry, Project, Publication, TimelineEntry } from './schemas';
import {
	contentFiles,
	jamData,
	mediaPaths,
	projectData,
	publicationData,
	siteYaml,
	timelineData
} from './test-fixtures/content';

// The accessors read through `loadContent()`, which globs `src/content/`; tests use the fixtures instead.
vi.mock('./read', async () => {
	const { contentFiles } = await import('./test-fixtures/content');
	return { readContentFiles: () => contentFiles() };
});

const project = (slug: string, overrides: Record<string, unknown> = {}) =>
	({ ...projectData(overrides), slug }) as Project;
const publication = (overrides: Record<string, unknown> = {}) =>
	publicationData(overrides) as unknown as Publication;
const entry = (overrides: Record<string, unknown> = {}) =>
	timelineData(overrides) as unknown as TimelineEntry;
const jam = (slug: string, year: string) =>
	({ ...jamData, period: { start: year, end: year }, slug }) as JamEntry;

describe('content loading', () => {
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

		const jams = sortJamEntries([jam('old', '2019'), jam('new', '2023'), jam('mid', '2021')]);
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
		const text = siteYaml.replace(/^(bio:.*\n|  (engines|research):.*\n)/gm, '');
		const fields = parseSite(text).problems.map((problem) => problem.split(': ')[1]);
		expect(fields).toEqual(expect.arrayContaining(['bio', 'home.engines', 'home.research']));
	});

	it('parseSite accepts a research intro', () => {
		const result = parseSite(
			siteYaml.replace(
				'  description: Research description.',
				'  description: Research description.\n  intro: An intro.'
			)
		);
		expect(result.problems).toEqual([]);
		expect(result.value?.research.intro).toBe('An intro.');
	});

	it('parseSite accepts a site without a research intro', () => {
		const result = parseSite(siteYaml);
		expect(result.problems).toEqual([]);
		expect(result.value?.research.intro).toBeUndefined();
	});

	it('parseSite refuses non-https links', () => {
		const result = parseSite(siteYaml.replace('https://github.com', 'http://github.com'));
		expect(result.problems).toEqual(['src/content/site.yaml: links.0.url: must be an https: URL']);
	});

	it('parseSkills refuses ids that are not kebab-case', () => {
		const result = parseSkills('- { id: Game_Dev, label: Game dev, group: Game Development }');
		expect(result.problems).toEqual(['src/content/skills.yaml: 0.id: must be a kebab-case id']);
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
		expect(parseTimeline('- { id: ok, category: job }').problems).toContain(
			'src/content/timeline.yaml: 0.category: must be phd, scholarship, teaching, student-group or education'
		);
	});

	it('builds Publications and Timeline entries from YAML, newest first', () => {
		const result = buildContent(
			contentFiles({
				publications: `
- { id: old, title: T, venue: V, year: 2020, authors: [A], doi: "https://doi.org/1" }
- { id: new, title: T, venue: V, year: "2024", authors: [A], doi: "https://doi.org/2" }
`.replace('2020,', '"2020",'),
				timeline: `
- { id: a, title: T, organisation: O, category: phd, period: { start: "2019", end: "2020" }, summary: S }
- { id: b, title: T, organisation: O, category: teaching, period: { start: "2022", end: current }, summary: S }
`
			})
		);
		expect(result.publications.map((p) => p.id)).toEqual(['new', 'old']);
		expect(result.timeline.map((t) => t.id)).toEqual(['b', 'a']);
	});

	it('sorts Publications and Timeline entries newest first', () => {
		const publications = sortPublications([
			publication({ id: 'a', year: '2021' }),
			publication({ id: 'b', year: '2024' }),
			publication({ id: 'c', year: '2022' })
		]);
		expect(publications.map((p) => p.id)).toEqual(['b', 'c', 'a']);

		const timeline = sortTimeline([
			entry({ id: 'a', period: { start: '2018', end: '2019' } }),
			entry({ id: 'b', period: { start: '2023', end: '2024' } }),
			entry({ id: 'c', period: { start: '2020', end: '2021' } })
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

describe('accessors', () => {
	it('getDeepDives lists every Deep dive, or those of one Project', () => {
		expect(getDeepDives().map((d) => `${d.projectSlug}/${d.slug}`)).toEqual([
			'fixture-game/netcode'
		]);
		expect(getDeepDives('fixture-game').map((d) => d.slug)).toEqual(['netcode']);
		expect(getDeepDives('no-such-project')).toEqual([]);
	});

	it('tryGetDeepDive finds a Deep dive by Project and slug, else undefined', () => {
		expect(tryGetDeepDive('fixture-game', 'netcode')?.title).toBe('Netcode');
		expect(tryGetDeepDive('fixture-game', 'nope')).toBeUndefined();
		expect(tryGetDeepDive('nope', 'netcode')).toBeUndefined();
	});

	it('getDefaultCover returns the first Featured project cover with its slug', () => {
		const featured = getFeaturedProjects()[0];
		expect(getDefaultCover()).toEqual({
			slug: featured.slug,
			src: featured.cover.src,
			alt: featured.cover.alt
		});
	});

	it('getSkillLabel returns the label and throws on an unknown Skill tag', () => {
		expect(getSkillLabel('godot')).toBe('Godot');
		expect(() => getSkillLabel('nope')).toThrow('Unknown Skill tag "nope"');
	});

	it('getProjectTitle returns the title and throws on an unknown Project slug', () => {
		expect(getProjectTitle('fixture-game')).toBe('Fixture Game');
		expect(() => getProjectTitle('nope')).toThrow('Unknown Project slug "nope"');
	});
});

describe('newestFirst', () => {
	it('sorts by the given date, newest first, and keeps file order on a tie', () => {
		const items = [
			{ id: 'a', date: '2021' },
			{ id: 'b', date: '2023' },
			{ id: 'c', date: '2021' },
			{ id: 'd', date: '2023' }
		];
		items.sort(newestFirst((item) => item.date));
		expect(items.map((item) => item.id)).toEqual(['b', 'd', 'a', 'c']);
	});
});

describe('projections', () => {
	it('toCard returns exactly the card fields', () => {
		const card = toCard(project('fixture-game'));
		expect(Object.keys(card).sort()).toEqual(
			[
				'accent',
				'contributions',
				'cover',
				'links',
				'period',
				'pitch',
				'role',
				'skills',
				'slug',
				'status',
				'title',
				'type'
			].sort()
		);
		for (const contribution of card.contributions) {
			expect(Object.keys(contribution).sort()).toEqual(['skills', 'text']);
		}
	});

	it('toCard returns resolved Skill tags for the card and each Contribution', () => {
		const card = toCard(project('fixture-game'));
		expect(card.skills).toEqual([{ id: 'godot', label: 'Godot' }]);
		expect(card.contributions[0].skills).toEqual([{ id: 'godot', label: 'Godot' }]);
	});

	it('toJamRow returns exactly the row fields', () => {
		expect(Object.keys(toJamRow(jam('jam-game', '2020'))).sort()).toEqual(
			['links', 'period', 'pitch', 'skills', 'slug', 'title'].sort()
		);
	});
});
