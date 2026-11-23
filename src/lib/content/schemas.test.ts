import { describe, expect, it } from 'vitest';
import { parseProject } from './load';
import { jamData, mediaPaths, projectData } from './test-fixtures/content';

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

	it('refuses non-https links', () => {
		const text = problemText(
			projectData({ links: [{ label: 'Site', url: 'http://example.com' }] })
		);
		expect(text).toContain('links.0.url: must be an https: URL');
	});
});
