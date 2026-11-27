import { describe, expect, it } from 'vitest';
import { cardRows } from './ProjectCardGrid.svelte';

describe('cardRows', () => {
	it('is 2 with no Contributions', () => {
		expect(cardRows([])).toBe(2);
		expect(cardRows([0, 0])).toBe(2);
	});
	it('is 2 plus the largest Contribution count', () => {
		expect(cardRows([1, 3, 2])).toBe(5);
	});
	it('adds one row for a label above each card', () => {
		expect(cardRows([], true)).toBe(3);
		expect(cardRows([1, 3, 2], true)).toBe(6);
	});
});
