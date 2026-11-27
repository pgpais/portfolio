import type { Site } from '$lib/content/schemas';

/** The schema.org `Person` for home (no email). */
export function personJsonLd(
	site: Pick<Site, 'name' | 'url' | 'links'> & { home: Pick<Site['home'], 'positioning'> }
) {
	return {
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: site.name,
		url: site.url,
		jobTitle: site.home.positioning,
		sameAs: site.links.map((link) => link.url)
	};
}

/** JSON for a `<script>` element: `<` is escaped so no value can close the element. */
export function jsonLdScript(data: unknown): string {
	return JSON.stringify(data).replaceAll('<', '\\u003c');
}
