import { describe, expect, it } from 'vitest';
import { robotsTxt } from './robots';

describe('robotsTxt', () => {
	it('names the sitemap under the given site URL', () => {
		const text = robotsTxt('https://x.com');
		expect(text).toContain('Sitemap: https://x.com/sitemap.xml');
		expect(text).toContain('User-agent: *\nAllow: /');
	});
});
