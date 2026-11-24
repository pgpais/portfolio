import { describe, expect, it } from 'vitest';
import { absoluteUrl } from './Seo.svelte';

describe('absoluteUrl', () => {
	it('prefixes a root-relative path with the site URL', () => {
		expect(absoluteUrl('https://x.com', '/work/')).toBe('https://x.com/work/');
	});

	it('returns an absolute URL unchanged', () => {
		expect(absoluteUrl('https://x.com', 'https://cdn.example.com/a.png')).toBe(
			'https://cdn.example.com/a.png'
		);
	});
});
