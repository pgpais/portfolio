import { describe, expect, it } from 'vitest';
import * as v from 'valibot';
import { parseDeepDive, parseProject } from './load';
import { PublicationSchema, TimelineEntrySchema } from './schemas';
import {
	jamData,
	mediaPaths,
	projectData,
	publicationData,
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
			projectData({ media: [{ src: 'https://example.com/a.png', alt: 'A', kind: 'image' }] })
		);
		expect(text).toContain('media.0.src: external media is not allowed (Decision 0007)');
	});

	it('refuses media missing alt', () => {
		const text = problemText(projectData({ media: [{ src: 'media/shot.png', kind: 'image' }] }));
		expect(text).toMatch(/media\.0\.alt:/);
	});

	it('refuses a cover file that does not exist', () => {
		const text = problemText(projectData({ cover: { src: 'media/missing.jpg', alt: 'Cover' } }));
		expect(text).toContain('cover.src: file media/missing.jpg does not exist');
	});

	it('refuses malformed and out-of-range dates', () => {
		expect(problemText(projectData({ period: { start: '2024-1' } }))).toContain(
			'period.start: must be a YYYY-MM date'
		);
		expect(problemText(projectData({ period: { start: '2024-13' } }))).toContain(
			'period.start: must be a YYYY-MM date'
		);
	});

	it('refuses an end before start', () => {
		const text = problemText(projectData({ period: { start: '2024-06', end: '2024-01' } }));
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

	it('refuses a bad published date', () => {
		expect(problems(publicationData({ published: '2024-13' }))).toEqual([
			'published: must be a YYYY-MM date'
		]);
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

	it('refuses an unknown kind', () => {
		expect(problems(timelineData({ kind: 'job' }))).toEqual([
			'kind: must be phd, scholarship, teaching, student-group or education'
		]);
	});

	it('refuses end before start', () => {
		expect(problems(timelineData({ period: { start: '2024-05', end: '2024-01' } }))).toEqual([
			'period: end must not be before start'
		]);
	});
});
