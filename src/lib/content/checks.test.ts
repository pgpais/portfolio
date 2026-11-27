import { describe, expect, it } from 'vitest';
import {
	checkContent,
	checkFiles,
	checkInvariants,
	checkReferences,
	knownId,
	uniqueIds
} from './checks';
import { buildContent, type Content } from './load';
import type {
	DeepDive,
	JamEntry,
	Project,
	Publication,
	Service,
	Skill,
	Testimonial
} from './schemas';
import type { TimelineEntry } from './schemas';
import {
	contentFiles,
	deepDiveData,
	jamData,
	projectData,
	publicationData,
	serviceData,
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
const jam = (slug: string, year: string) =>
	({ ...jamData, period: { start: year, end: year }, slug }) as JamEntry;
const deepDive = (slug: string, overrides: Record<string, unknown> = {}) =>
	({ ...deepDiveData(overrides), slug, projectSlug: 'fixture-game' }) as DeepDive;

/** The valid fixture content, with parts replaced. */
function content(overrides: Partial<Content> = {}): Content {
	return { ...buildContent(contentFiles()), ...overrides };
}

const PROJECT_FILE = 'src/content/projects/fixture-game/index.md';

describe('uniqueIds and knownId', () => {
	it('uniqueIds reports each repeated id by index', () => {
		expect(uniqueIds('f.yaml', 'id', ['a', 'b', 'a', 'a'], 'Thing')).toEqual([
			'f.yaml: 2.id: duplicate Thing id "a"',
			'f.yaml: 3.id: duplicate Thing id "a"'
		]);
		expect(uniqueIds('f.yaml', 'id', ['a', 'b'], 'Thing')).toEqual([]);
	});

	it('knownId reports an id that is not known', () => {
		const known = new Set(['a']);
		expect(knownId('f.yaml', '0.ref', 'a', known, 'Thing')).toEqual([]);
		expect(knownId('f.yaml', '0.ref', 'b', known, 'Thing')).toEqual([
			'f.yaml: 0.ref: unknown Thing "b"'
		]);
	});
});

describe('checkReferences', () => {
	it('accepts the fixture content', () => {
		expect(checkContent(content(), new Set(['fixture-paper.pdf']))).toEqual([]);
	});

	it('reports unknown Skill tags with file and field', () => {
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
			`${PROJECT_FILE}: contributions.0.skills.1: unknown Skill tag "godto"`
		]);
	});

	it('reports a missing Deep dive reference', () => {
		const problems = checkReferences(
			content({
				projects: [
					project('fixture-game', {
						contributions: [{ text: 'Built it.', skills: ['godot'], deepDive: 'missing' }]
					})
				]
			})
		);
		expect(problems).toEqual([
			`${PROJECT_FILE}: contributions.0.deepDive: no Deep dive "missing.md" in this Project folder`
		]);
	});

	it('reports unknown Skill tags in Jam entries and Deep dives', () => {
		const problems = checkReferences(
			content({
				jamEntries: [{ ...jam('jam-game', '2023'), skills: ['nope'] }],
				deepDives: { 'fixture-game': [deepDive('netcode', { skills: ['netcode'] })] }
			})
		);
		expect(problems).toEqual([
			'src/content/projects/jam-game/index.md: skills.0: unknown Skill tag "nope"',
			'src/content/projects/fixture-game/netcode.md: skills.0: unknown Skill tag "netcode"'
		]);
	});

	it('reports an unknown Publication project slug', () => {
		const problems = checkReferences(
			content({ publications: [publication({ pdf: undefined, project: 'nope' })] })
		);
		expect(problems).toEqual([
			'src/content/publications.yaml: 0.project: unknown Project slug "nope"'
		]);
	});

	it('reports a missing Publication PDF', () => {
		const publications = [publication()];
		expect(checkReferences(content({ publications }), new Set(['fixture-paper.pdf']))).toEqual([]);
		expect(checkReferences(content({ publications }), new Set())).toEqual([
			'src/content/publications.yaml: 0.pdf: file fixture-paper.pdf does not exist in src/content/research/'
		]);
	});

	it('reports an unknown Project slug in a Service', () => {
		const problems = checkReferences(
			content({ services: [service({ projects: ['fixture-game', 'nope'], publications: [] })] })
		);
		expect(problems).toEqual([
			'src/content/services.yaml: 0.projects.1: unknown Project slug "nope"'
		]);
	});

	it('reports an unknown Publication id in a Service', () => {
		expect(checkReferences(content({ services: [service()] }))).toEqual([
			'src/content/services.yaml: 0.publications.0: unknown Publication id "fixture-paper"'
		]);
	});

	it('reports an unknown Skill tag in a Service', () => {
		const problems = checkReferences(
			content({ services: [service({ publications: [], skill: 'nope' })] })
		);
		expect(problems).toEqual(['src/content/services.yaml: 0.skill: unknown Skill tag "nope"']);
	});

	it('reports an unknown Project slug in a Testimonial', () => {
		expect(checkReferences(content({ testimonials: [testimonial({ project: 'nope' })] }))).toEqual([
			'src/content/testimonials.yaml: 0.project: unknown Project slug "nope"'
		]);
	});
});

describe('checkInvariants', () => {
	it('reports no Featured project', () => {
		expect(checkInvariants(content({ projects: [project('fixture-game')] }))).toEqual([
			'src/content/projects: (featured): a Featured project is needed for the default preview picture'
		]);
	});

	it('reports a duplicate Project order', () => {
		const projects = [
			project('fixture-game', { featured: true }),
			project('other-game', { order: 1 })
		];
		expect(checkInvariants(content({ projects }))).toEqual([
			'src/content/projects/other-game/index.md: order: duplicate order 1, also used by "fixture-game"'
		]);
	});

	it('reports a Deep dive slug that is not kebab-case', () => {
		const deepDives = { 'fixture-game': [deepDive('Net_Code')] };
		expect(checkInvariants(content({ deepDives }))).toEqual([
			'src/content/projects/fixture-game/Net_Code.md: (file name): Deep dive slug must be kebab-case'
		]);
	});

	it('reports a Skill tag that nothing uses', () => {
		const skills: Skill[] = [
			...content().skills,
			{ id: 'test-tag', label: 'Test', group: 'Libraries' }
		];
		expect(checkInvariants(content({ skills }))).toEqual([
			'src/content/skills.yaml: 2.id: Skill tag "test-tag" is not used'
		]);
	});

	it('counts a Service, Jam entry or Deep dive as using a Skill tag', () => {
		const skills: Skill[] = [{ id: 'unity', label: 'Unity', group: 'Game Development' }];
		const onlyProject = content({ skills, deepDives: {}, services: [] });
		const base = {
			...onlyProject,
			projects: [
				project('fixture-game', {
					featured: true,
					skills: [],
					contributions: [{ text: 't', skills: [] }]
				})
			]
		};
		expect(checkInvariants(base)).toHaveLength(1);
		expect(checkInvariants({ ...base, jamEntries: [jam('jam-game', '2023')] })).toEqual([]);
		expect(
			checkInvariants({ ...base, deepDives: { 'fixture-game': [deepDive('netcode')] } })
		).toEqual([]);
		expect(checkInvariants({ ...base, services: [service({ skill: 'unity' })] })).toEqual([]);
	});

	it('reports a duplicate Skill tag id', () => {
		const skills: Skill[] = [
			{ id: 'godot', label: 'Godot', group: 'Game Development' },
			{ id: 'godot', label: 'Godot again', group: 'Game Development' }
		];
		expect(checkInvariants(content({ skills }))).toContain(
			'src/content/skills.yaml: 1.id: duplicate Skill tag id "godot"'
		);
	});

	it('reports duplicate Publication, Timeline entry and Service ids', () => {
		const problems = checkInvariants(
			content({
				publications: [publication({ pdf: undefined }), publication({ pdf: undefined })],
				timeline: [entry(), entry()],
				services: [service(), service()]
			})
		);
		expect(problems).toEqual(
			expect.arrayContaining([
				'src/content/publications.yaml: 1.id: duplicate Publication id "fixture-paper"',
				'src/content/timeline.yaml: 1.id: duplicate Timeline entry id "fixture-phd"',
				'src/content/services.yaml: 1.id: duplicate Service id "fixture-service"'
			])
		);
	});
});

describe('checkFiles', () => {
	it('reports a cover with a type that is not a served image', () => {
		const projects = [
			project('fixture-game', { featured: true, cover: { src: 'media/cover.gif', alt: 'Cover' } })
		];
		expect(checkFiles(content({ projects }))).toEqual([
			`${PROJECT_FILE}: cover.src: .gif is not a served image type`
		]);
		const video = [
			project('fixture-game', { featured: true, cover: { src: 'media/cover.mp4', alt: 'Cover' } })
		];
		expect(checkFiles(content({ projects: video }))).toEqual([
			`${PROJECT_FILE}: cover.src: .mp4 is not a served image type`
		]);
	});

	it('reports a media extension the site does not serve', () => {
		const projects = [
			project('fixture-game', {
				featured: true,
				media: [
					{ src: 'media/a.png', alt: 'A' },
					{ src: 'media/b.mp4', alt: 'B' },
					{ src: 'media/c.gif', alt: 'C' }
				]
			})
		];
		expect(checkFiles(content({ projects }))).toEqual([
			`${PROJECT_FILE}: media.2.src: .gif is not a served type`
		]);
	});

	it('reports a media entry equal to the cover', () => {
		const projects = [
			project('fixture-game', {
				featured: true,
				cover: { src: 'media/cover.jpg', alt: 'Cover' },
				media: [
					{ src: 'media/shot.png', alt: 'Shot' },
					{ src: 'media/cover.jpg', alt: 'Cover' }
				]
			})
		];
		expect(checkFiles(content({ projects }))).toEqual([
			`${PROJECT_FILE}: media.1.src: the cover is added to the gallery automatically`
		]);
	});

	it('reports a Publication pdf that is not a .pdf file', () => {
		const publications = [publication({ pdf: 'paper.docx' })];
		expect(checkFiles(content({ publications }))).toEqual([
			'src/content/publications.yaml: 0.pdf: paper.docx is not a .pdf file'
		]);
	});
});
