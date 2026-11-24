import { describe, expect, it } from 'vitest';
import { cardTags } from './ProjectCard.svelte';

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
