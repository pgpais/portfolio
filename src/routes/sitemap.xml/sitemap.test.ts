import { describe, expect, it } from 'vitest';
import { sitemapUrls, sitemapXml } from './sitemap';

const base = 'https://x.com';

describe('sitemapUrls', () => {
	const urls = sitemapUrls(base, ['alpha', 'beta'], { alpha: [{ slug: 'netcode' }] });

	it('lists the fixed pages, each Project and each Deep dive', () => {
		expect(urls).toEqual([
			'https://x.com/',
			'https://x.com/work/',
			'https://x.com/work/alpha/',
			'https://x.com/work/beta/',
			'https://x.com/work/alpha/netcode/',
			'https://x.com/research/',
			'https://x.com/cv/',
			'https://x.com/freelance/',
			'https://x.com/contact/'
		]);
	});

	it('ends every URL with a slash and has no duplicates', () => {
		expect(urls.every((url) => url.endsWith('/'))).toBe(true);
		expect(new Set(urls).size).toBe(urls.length);
	});

	it('works with no Deep dives', () => {
		expect(sitemapUrls(base, [], {})).toHaveLength(6);
	});
});

describe('sitemapXml', () => {
	it('wraps each URL in a url element', () => {
		expect(sitemapXml([`${base}/`])).toContain('<url><loc>https://x.com/</loc></url>');
	});
});
