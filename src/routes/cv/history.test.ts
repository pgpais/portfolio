import { describe, expect, it } from 'vitest';
import { history, type HistoryProject, type HistoryTimelineEntry } from './history';

const period = { start: '2024-01' };
const project = (slug: string): HistoryProject => ({
	slug,
	title: slug,
	pitch: 'Pitch.',
	role: 'Programmer',
	period,
	kind: 'game'
});
const entry = (id: string): HistoryTimelineEntry => ({
	id,
	title: id,
	organisation: 'Org',
	kind: 'phd',
	period,
	summary: 'Summary.'
});

describe('history', () => {
	it('highlights lists Projects under Projects in the given order', () => {
		const groups = history([project('b'), project('a')], [entry('x')], 'highlights');
		expect(groups[0].heading).toBe('Projects');
		expect(groups[0].items.map((item) => item.type)).toEqual(['project', 'project']);
		expect(groups[0].items.map((item) => (item as HistoryProject).slug)).toEqual(['b', 'a']);
	});

	it('highlights lists Timeline entries under Roles in the given order', () => {
		const groups = history([project('a')], [entry('new'), entry('old')], 'highlights');
		expect(groups[1].heading).toBe('Roles');
		expect(groups[1].items.map((item) => item.type)).toEqual(['timeline', 'timeline']);
		expect(groups[1].items.map((item) => (item as { id: string }).id)).toEqual(['new', 'old']);
	});

	it('highlights leaves out a group with no items', () => {
		expect(history([], [entry('x')], 'highlights').map((group) => group.heading)).toEqual([
			'Roles'
		]);
		expect(history([project('a')], [], 'highlights').map((group) => group.heading)).toEqual([
			'Projects'
		]);
	});
});
