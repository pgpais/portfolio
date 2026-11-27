/** The robots.txt text: everything may be crawled, and the sitemap is named. */
export function robotsTxt(siteUrl: string): string {
	return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}
