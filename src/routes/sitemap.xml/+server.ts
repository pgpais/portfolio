import { getDeepDives, getProjects, getSite } from '$lib/content/load';
import { sitemapUrls, sitemapXml } from './sitemap';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const deepDivesByProject: Record<string, { slug: string }[]> = {};
	for (const deepDive of getDeepDives()) {
		(deepDivesByProject[deepDive.projectSlug] ??= []).push(deepDive);
	}
	const urls = sitemapUrls(
		getSite().url,
		getProjects().map((project) => project.slug),
		deepDivesByProject
	);
	return new Response(sitemapXml(urls), { headers: { 'Content-Type': 'application/xml' } });
};
