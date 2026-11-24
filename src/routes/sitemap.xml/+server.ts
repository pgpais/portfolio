import { getProjects, getSite, loadContent } from '$lib/content/load';
import { sitemapUrls, sitemapXml } from './sitemap';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const urls = sitemapUrls(
		getSite().url,
		getProjects().map((project) => project.slug),
		loadContent().deepDives
	);
	return new Response(sitemapXml(urls), { headers: { 'Content-Type': 'application/xml' } });
};
