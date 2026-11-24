/** Every page URL, with trailing slashes and no duplicates. */
export function sitemapUrls(
	siteUrl: string,
	projectSlugs: string[],
	deepDives: Record<string, { slug: string }[]>
): string[] {
	const paths = [
		'/',
		'/work/',
		...projectSlugs.map((slug) => `/work/${slug}/`),
		...Object.entries(deepDives).flatMap(([project, list]) =>
			list.map((deepDive) => `/work/${project}/${deepDive.slug}/`)
		),
		'/research/',
		'/cv/',
		'/freelance/',
		'/contact/'
	];
	return [...new Set(paths)].map((path) => `${siteUrl}${path}`);
}

export function sitemapXml(urls: string[]): string {
	const entries = urls.map((url) => `\t<url><loc>${url}</loc></url>`).join('\n');
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}
