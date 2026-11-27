import { describe, expect, it } from 'vitest';
import { PAGES } from '$lib/pages';
import { sitemapUrls, sitemapXml } from './sitemap';

const base = 'https://x.com';

describe('sitemapUrls', () => {
	const urls = sitemapUrls(base, ['alpha', 'beta'], { alpha: [{ slug: 'netcode' }] });

	it('lists the page list, each Project and each Deep dive', () => {
		expect(urls).toEqual([
			...PAGES.map((page) => `https://x.com${page.path}`),
			'https://x.com/work/alpha/',
			'https://x.com/work/beta/',
			'https://x.com/work/alpha/netcode/'
		]);
	});

	it('ends every URL with a slash and has no duplicates', () => {
		expect(urls.every((url) => url.endsWith('/'))).toBe(true);
		expect(new Set(urls).size).toBe(urls.length);
	});

	it('works with no Deep dives', () => {
		expect(sitemapUrls(base, [], {})).toHaveLength(PAGES.length);
	});
});

describe('page list', () => {
	// Every static route folder as a path with a trailing slash; `/404` and dynamic `[param]` routes are left out.
	const staticPaths = Object.keys(import.meta.glob('/src/routes/**/+page.svelte'))
		.map((file) => file.replace('/src/routes', '').replace('+page.svelte', ''))
		.filter((path) => path !== '/404/' && !path.includes('['));

	it('finds the static route folders', () => {
		expect(staticPaths).toContain('/');
		expect(staticPaths).toContain('/work/');
	});

	it('has every static route folder in PAGES', () => {
		const listed = PAGES.map((page) => page.path);
		for (const path of staticPaths) expect(listed, path).toContain(path);
	});

	it('has a route folder for every entry in PAGES', () => {
		for (const { path } of PAGES) expect(staticPaths, path).toContain(path);
	});
});

describe('sitemapXml', () => {
	it('wraps each URL in a url element', () => {
		expect(sitemapXml([`${base}/`])).toContain('<url><loc>https://x.com/</loc></url>');
	});
});
