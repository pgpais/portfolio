import { describe, expect, it } from 'vitest';
import { cardRows, cardTags, statusLink } from './ProjectCard.svelte';

const labels = { a: 'Alpha', b: 'Beta' };

describe('cardTags', () => {
	it('shows the first four tags and counts the rest', () => {
		const result = cardTags(['a', 'b', 'c', 'd', 'e', 'f'], labels);
		expect(result.shown.map((tag) => tag.id)).toEqual(['a', 'b', 'c', 'd']);
		expect(result.extra).toBe(2);
	});
	it('uses the label, falling back to the id', () => {
		expect(cardTags(['a', 'z'], labels).shown.map((tag) => tag.label)).toEqual(['Alpha', 'z']);
	});
	it('has no extra when the tags fit', () => {
		expect(cardTags(['a', 'b'], labels).extra).toBe(0);
	});
});

describe('cardRows', () => {
	it('is 2 with no Contributions', () => {
		expect(cardRows([])).toBe(2);
		expect(cardRows([0, 0])).toBe(2);
	});
	it('is 2 plus the largest Contribution count', () => {
		expect(cardRows([1, 3, 2])).toBe(5);
	});
});

describe('statusLink', () => {
	const links = [
		{ label: 'Itch.io', url: 'https://example.itch.io/a' },
		{ label: 'Website', url: 'https://example.com' }
	];
	it('returns the first link for a released Project', () => {
		expect(statusLink({ status: 'released', links })).toEqual(links[0]);
	});
	it('returns the first link for an in-development Project', () => {
		expect(statusLink({ status: 'in-development', links })).toEqual(links[0]);
	});
	it('returns undefined for a discontinued Project', () => {
		expect(statusLink({ status: 'discontinued', links })).toBeUndefined();
	});
	it('returns undefined for a Project without links', () => {
		expect(statusLink({ status: 'released', links: [] })).toBeUndefined();
		expect(statusLink({ status: 'in-development', links: [] })).toBeUndefined();
	});
});
