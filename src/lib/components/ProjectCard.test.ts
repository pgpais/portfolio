import { describe, expect, it } from 'vitest';
import { cardTags, statusLink } from './ProjectCard.svelte';

const tag = (id: string) => ({ id, label: id.toUpperCase() });

describe('cardTags', () => {
	it('shows the first four resolved tags and counts the rest', () => {
		const result = cardTags(['a', 'b', 'c', 'd', 'e', 'f'].map(tag));
		expect(result.shown.map((t) => t.id)).toEqual(['a', 'b', 'c', 'd']);
		expect(result.extra).toBe(2);
	});
	it('keeps each tag as given, with its label', () => {
		expect(cardTags([tag('a'), tag('z')]).shown).toEqual([
			{ id: 'a', label: 'A' },
			{ id: 'z', label: 'Z' }
		]);
	});
	it('has no extra when the tags fit', () => {
		expect(cardTags([tag('a'), tag('b')]).extra).toBe(0);
	});
	it('honours a custom limit', () => {
		expect(cardTags([tag('a'), tag('b'), tag('c')], 1).extra).toBe(2);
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
