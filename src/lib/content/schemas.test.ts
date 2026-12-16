import { describe, expect, it } from 'vitest';
import * as v from 'valibot';
import { parse as parseYaml } from 'yaml';
import { parseDeepDive, parseProject } from './load';
import {
	PublicationSchema,
	SkillSchema,
	ServiceSchema,
	SiteSchema,
	TestimonialSchema,
	TimelineEntrySchema
} from './schemas';
import {
	jamData,
	mediaPaths,
	projectData,
	publicationData,
	serviceData,
	testimonialData,
	siteYaml,
	timelineData
} from './test-fixtures/content';

const parse = (data: unknown) => parseProject('fixture-game', data, mediaPaths);
const problemText = (data: unknown) => parse(data).problems.join('\n');

describe('Project and Jam entry schemas', () => {
	it('accepts a complete Project', () => {
		const result = parse(projectData());
		expect(result.problems).toEqual([]);
		expect(result.value?.project?.slug).toBe('fixture-game');
	});

	it('accepts a Jam entry with only the required fields', () => {
		const result = parse(jamData);
		expect(result.problems).toEqual([]);
		expect(result.value?.jamEntry?.title).toBe('Jam Game');
	});

	it('refuses a Project missing accent', () => {
		const { accent: _, ...data } = projectData();
		expect(problemText(data)).toMatch(/index\.md: accent:/);
	});

	it('refuses external media URLs', () => {
		const text = problemText(
			projectData({ media: [{ src: 'https://example.com/a.png', alt: 'A' }] })
		);
		expect(text).toContain('media.0.src: external media is not allowed (Decision 0007)');
	});

	it('refuses media missing alt', () => {
		const text = problemText(projectData({ media: [{ src: 'media/shot.png' }] }));
		expect(text).toMatch(/media\.0\.alt:/);
	});

	it('accepts a Project without outcome', () => {
		const { outcome: _, ...data } = projectData();
		expect(problemText(data)).toBe('');
	});

	it('refuses a media item with kind', () => {
		const text = problemText(
			projectData({ media: [{ src: 'media/shot.png', alt: 'Shot', kind: 'image' }] })
		);
		expect(text).toMatch(/media\.0\.kind:/);
	});

	it('refuses a cover file that does not exist', () => {
		const text = problemText(projectData({ cover: { src: 'media/missing.jpg', alt: 'Cover' } }));
		expect(text).toContain('cover.src: file media/missing.jpg does not exist');
	});

	it('refuses a month as a year', () => {
		expect(problemText(projectData({ period: { start: '2025-03', end: '2025' } }))).toContain(
			'period.start: must be a YYYY year'
		);
		expect(problemText(projectData({ period: { start: '2025', end: '2025-03' } }))).toContain(
			"period.end: must be a YYYY year or 'current'"
		);
	});

	it('refuses a missing end', () => {
		expect(problemText(projectData({ period: { start: '2025' } }))).toContain('period.end:');
	});

	it('accepts end: current', () => {
		expect(parse(projectData({ period: { start: '2025', end: 'current' } })).problems).toEqual([]);
	});

	it('refuses an end before start', () => {
		const text = problemText(projectData({ period: { start: '2024', end: '2023' } }));
		expect(text).toContain('end must not be before start');
	});

	it('refuses a Project or Contribution with no Skill tags', () => {
		expect(problemText(projectData({ skills: [] }))).toContain(
			'skills: needs at least one Skill tag'
		);
		expect(
			problemText(projectData({ contributions: [{ text: 'Built it.', skills: [] }] }))
		).toContain('contributions.0.skills: needs at least one Skill tag');
	});

	it('refuses a Jam entry missing period or skills', () => {
		const { period: _, skills: __, ...data } = jamData;
		const text = problemText(data);
		expect(text).toMatch(/index\.md: period:/);
		expect(text).toMatch(/index\.md: skills:/);
	});

	it('refuses non-https links', () => {
		const text = problemText(
			projectData({ links: [{ label: 'Site', url: 'http://example.com' }] })
		);
		expect(text).toContain('links.0.url: must be an https: URL');
	});
});

describe('Deep dive schema', () => {
	const deepDive = (overrides: Record<string, unknown> = {}) => ({
		title: 'Netcode',
		summary: 'How sync works.',
		published: '2026-10-05',
		skills: ['godot'],
		...overrides
	});
	const deepDiveText = (data: unknown) =>
		parseDeepDive('fixture-game', 'netcode', data).problems.join('\n');

	it('accepts a complete Deep dive', () => {
		const result = parseDeepDive('fixture-game', 'netcode', deepDive({ updated: '2026-11-01' }));
		expect(result.problems).toEqual([]);
		expect(result.value?.projectSlug).toBe('fixture-game');
	});

	it('refuses malformed published and updated dates', () => {
		expect(deepDiveText(deepDive({ published: '2026-10' }))).toContain(
			'fixture-game/netcode.md: published: must be a YYYY-MM-DD date'
		);
		expect(deepDiveText(deepDive({ updated: '2026-10-32' }))).toContain(
			'updated: must be a YYYY-MM-DD date'
		);
	});

	it('refuses updated before published', () => {
		expect(deepDiveText(deepDive({ updated: '2026-10-01' }))).toContain(
			'updated must not be before published'
		);
	});

	it('refuses a Deep dive with no Skill tags', () => {
		expect(deepDiveText(deepDive({ skills: [] }))).toContain(
			'skills: needs at least one Skill tag'
		);
	});
});

describe('Publication schema', () => {
	const problems = (data: unknown) =>
		v
			.safeParse(PublicationSchema, data)
			.issues?.map((issue) => `${v.getDotPath(issue)}: ${issue.message}`) ?? [];

	it('accepts a full item', () => {
		expect(problems(publicationData())).toEqual([]);
	});

	it('accepts an item without pdf, award and project', () => {
		expect(
			problems(publicationData({ pdf: undefined, award: undefined, project: undefined }))
		).toEqual([]);
	});

	it('refuses a non-https doi', () => {
		expect(problems(publicationData({ doi: 'http://doi.org/10.1/x' }))).toEqual([
			'doi: must be an https: URL'
		]);
	});

	it('refuses a month as a year', () => {
		expect(problems(publicationData({ year: '2024-03' }))).toEqual(['year: must be a YYYY year']);
	});

	it('refuses empty authors', () => {
		expect(problems(publicationData({ authors: [] }))).toEqual([
			'authors: needs at least one author'
		]);
	});

	it('refuses a pdf with a path or an external URL', () => {
		expect(problems(publicationData({ pdf: 'a/b.pdf' }))).toHaveLength(1);
		expect(problems(publicationData({ pdf: 'https://x.org/a.pdf' }))).not.toEqual([]);
	});
});

describe('Timeline entry schema', () => {
	const problems = (data: unknown) =>
		v
			.safeParse(TimelineEntrySchema, data)
			.issues?.map((issue) => `${v.getDotPath(issue) ?? '(root)'}: ${issue.message}`) ?? [];

	it('accepts a full item', () => {
		expect(problems(timelineData())).toEqual([]);
	});

	it('refuses an unknown category', () => {
		expect(problems(timelineData({ category: 'job' }))).toEqual([
			'category: must be phd, scholarship, teaching, student-group or education'
		]);
	});

	it('refuses end before start', () => {
		expect(problems(timelineData({ period: { start: '2024', end: '2023' } }))).toEqual([
			'period: end must not be before start'
		]);
	});
});

const issues = (schema: v.GenericSchema, data: unknown) =>
	v.safeParse(schema, data).issues?.map((issue) => `${v.getDotPath(issue)}: ${issue.message}`) ??
	[];

describe('Service schema', () => {
	it('accepts a full item and one without publications and skill', () => {
		expect(issues(ServiceSchema, serviceData())).toEqual([]);
		expect(
			issues(ServiceSchema, serviceData({ publications: undefined, skill: undefined }))
		).toEqual([]);
	});

	it('refuses empty projects', () => {
		expect(issues(ServiceSchema, serviceData({ projects: [] }))).toEqual([
			'projects: needs at least one Project slug'
		]);
	});

	it('refuses a bad id', () => {
		expect(issues(ServiceSchema, serviceData({ id: 'Bad Id' }))).toEqual([
			'id: must be a kebab-case id'
		]);
	});

	it('refuses a missing summary', () => {
		expect(issues(ServiceSchema, serviceData({ summary: undefined }))).toHaveLength(1);
	});
});

describe('Testimonial schema', () => {
	it('accepts an item without a project', () => {
		expect(issues(TestimonialSchema, testimonialData({ project: undefined }))).toEqual([]);
	});

	it('refuses an empty quote', () => {
		expect(issues(TestimonialSchema, testimonialData({ quote: ' ' }))).toEqual([
			'quote: must not be empty'
		]);
	});
});

describe('Site schema freelance fields', () => {
	const site = (overrides: Record<string, unknown>) => ({
		...(parseYaml(siteYaml) as Record<string, unknown>),
		...overrides
	});

	it('accepts the fixture Site', () => {
		expect(issues(SiteSchema, site({}))).toEqual([]);
	});

	const freelance = (overrides: Record<string, unknown>) => {
		const base = parseYaml(siteYaml) as { freelance: Record<string, unknown> };
		return { ...site({}), freelance: { ...base.freelance, ...overrides } };
	};

	it('accepts a missing startingFrom', () => {
		const { startingFrom: _startingFrom, ...rest } = freelance({}).freelance;
		expect(issues(SiteSchema, site({ freelance: rest }))).toEqual([]);
	});

	it('refuses a non-positive startingFrom', () => {
		expect(issues(SiteSchema, freelance({ startingFrom: 0 }))).toEqual([
			'freelance.startingFrom: must be a positive integer'
		]);
	});

	it('refuses empty engagements', () => {
		expect(issues(SiteSchema, freelance({ engagements: [] }))).toEqual([
			'freelance.engagements: needs at least one Engagement'
		]);
	});

	it('accepts an intro of several paragraphs and an introNote', () => {
		expect(
			issues(SiteSchema, freelance({ intro: ['First.', 'Second.'], introNote: 'A note.' }))
		).toEqual([]);
	});

	it('refuses a single-string intro', () => {
		expect(issues(SiteSchema, freelance({ intro: 'One paragraph.' }))).toHaveLength(1);
	});

	it('refuses an empty intro', () => {
		expect(issues(SiteSchema, freelance({ intro: [] }))).toEqual([
			'freelance.intro: needs at least one paragraph'
		]);
	});

	it('refuses the old flat researchIntro key', () => {
		expect(issues(SiteSchema, site({ researchIntro: 'An intro.' }))).toHaveLength(1);
	});
});

describe('Site page blocks', () => {
	const base = () => parseYaml(siteYaml) as Record<string, Record<string, unknown>>;

	it.each(['home', 'work', 'research', 'cv', 'freelance', 'contact'])(
		'refuses a %s block without a description',
		(block) => {
			const site = base();
			delete site[block].description;
			expect(issues(SiteSchema, site)).toEqual([
				`${block}.description: Invalid key: Expected "description" but received undefined`
			]);
		}
	);

	it('refuses a startingFromText without {amount}', () => {
		const site = base();
		site.freelance.startingFromText = 'Projects start soon.';
		expect(issues(SiteSchema, site)).toEqual(['freelance.startingFromText: must contain {amount}']);
	});
});

describe('Site url', () => {
	const site = (url?: string) => {
		const { url: _url, ...rest } = parseYaml(siteYaml) as Record<string, unknown>;
		return url === undefined ? rest : { ...rest, url };
	};

	it('refuses a missing url', () => {
		expect(issues(SiteSchema, site())).toHaveLength(1);
	});

	it('refuses an http: url', () => {
		expect(issues(SiteSchema, site('http://example.com'))).toEqual(['url: must be an https: URL']);
	});

	it('refuses a url ending in /', () => {
		expect(issues(SiteSchema, site('https://example.com/'))).toEqual(['url: must not end with /']);
	});
});

describe('Contact schema', () => {
	const site = (overrides: Record<string, unknown>) => {
		const base = parseYaml(siteYaml) as { contact: Record<string, unknown> };
		return { ...base, contact: { ...base.contact, ...overrides } };
	};

	it('refuses a missing contact', () => {
		const { contact: _contact, ...rest } = parseYaml(siteYaml) as Record<string, unknown>;
		expect(issues(SiteSchema, rest)).toHaveLength(1);
	});

	it('refuses a non-UUID formKey', () => {
		expect(issues(SiteSchema, site({ formKey: 'nope' }))).toEqual([
			'contact.formKey: must be a UUID'
		]);
	});

	it('refuses the old budgets key', () => {
		expect(issues(SiteSchema, site({ budgets: ['Under 2000'] }))).toHaveLength(1);
	});

	it('refuses empty timelines', () => {
		expect(issues(SiteSchema, site({ timelines: [] }))).toEqual([
			'contact.timelines: needs at least one timeline'
		]);
	});
});

describe('strict schemas', () => {
	it('refuses an unknown key in a Project, naming it', () => {
		expect(problemText(projectData({ deepdive: 'x' }))).toContain('index.md: deepdive:');
	});

	it('refuses an unknown key in a nested object', () => {
		expect(problemText(projectData({ period: { start: '2024', end: '2024', x: 1 } }))).toContain(
			'period.x:'
		);
	});

	it('accepts an unknown key in a Jam entry', () => {
		const result = parse({ ...jamData, note: 'anything' });
		expect(result.problems).toEqual([]);
	});
});

describe('Skill schema group', () => {
	it('accepts a known group', () => {
		expect(
			v.safeParse(SkillSchema, { id: 'godot', label: 'Godot', group: 'Libraries' }).success
		).toBe(true);
	});

	it('refuses an unknown group, listing the groups', () => {
		const result = v.safeParse(SkillSchema, { id: 'godot', label: 'Godot', group: 'Engines' });
		expect(result.success).toBe(false);
		expect(result.issues?.[0].message).toBe(
			'must be Game Development, Programming Languages, Libraries or Databases'
		);
	});
});
