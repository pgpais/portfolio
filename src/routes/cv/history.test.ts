import { describe, expect, it } from 'vitest';
import { history, parseOrder, type HistoryProject, type HistoryTimelineEntry } from './history';

const project = (slug: string, start = '2024'): HistoryProject => ({
	slug,
	title: slug,
	pitch: 'Pitch.',
	role: 'Programmer',
	period: { start, end: start },
	projectType: 'game'
});
const entry = (id: string, start = '2024'): HistoryTimelineEntry => ({
	id,
	title: id,
	organisation: 'Org',
	category: 'phd',
	period: { start, end: start },
	summary: 'Summary.'
});

describe('history', () => {
	it('highlights lists Projects under Projects in the given order', () => {
		const groups = history([project('b'), project('a')], [entry('x')], 'highlights');
		expect(groups[0].heading).toBe('Projects');
		expect(groups[0].items.map((item) => item.type)).toEqual(['project', 'project']);
		expect(groups[0].items.map((item) => (item as HistoryProject).slug)).toEqual(['b', 'a']);
	});

	it('highlights lists Timeline entries under Experience in the given order', () => {
		const groups = history([project('a')], [entry('new'), entry('old')], 'highlights');
		expect(groups[1].heading).toBe('Experience');
		expect(groups[1].items.map((item) => item.type)).toEqual(['timeline', 'timeline']);
		expect(groups[1].items.map((item) => (item as { id: string }).id)).toEqual(['new', 'old']);
	});

	it('highlights leaves out a group with no items', () => {
		expect(history([], [entry('x')], 'highlights').map((group) => group.heading)).toEqual([
			'Experience'
		]);
		expect(history([project('a')], [], 'highlights').map((group) => group.heading)).toEqual([
			'Projects'
		]);
	});
});

describe('parseOrder', () => {
	it('reads chronological', () => {
		expect(parseOrder('chronological')).toBe('chronological');
	});

	it('treats null and unknown values as highlights', () => {
		expect(parseOrder(null)).toBe('highlights');
		expect(parseOrder('other')).toBe('highlights');
	});
});

describe('history chronological', () => {
	it('mixes Projects and Timeline entries newest start first', () => {
		const groups = history(
			[project('p-old', '2020'), project('p-new', '2024')],
			[entry('t-mid', '2022')],
			'chronological'
		);
		expect(groups[0].items.map((item) => item.type)).toEqual(['project', 'timeline', 'project']);
		expect(groups[0].items.map((item) => (item.type === 'project' ? item.slug : item.id))).toEqual([
			'p-new',
			't-mid',
			'p-old'
		]);
	});

	it('puts a Project before a Timeline entry with the same start', () => {
		const groups = history([project('p')], [entry('t')], 'chronological');
		expect(groups[0].items.map((item) => item.type)).toEqual(['project', 'timeline']);
	});

	it('keeps Project first and file order for items in the same year', () => {
		const groups = history(
			[project('p1', '2023'), project('p2', '2023')],
			[entry('t1', '2023'), entry('t2', '2023'), entry('t0', '2024')],
			'chronological'
		);
		expect(groups[0].items.map((item) => (item.type === 'project' ? item.slug : item.id))).toEqual([
			't0',
			'p1',
			'p2',
			't1',
			't2'
		]);
	});

	it('has a single group with no heading', () => {
		const groups = history([project('p')], [entry('t')], 'chronological');
		expect(groups).toHaveLength(1);
		expect(groups[0].heading).toBeUndefined();
	});
});
