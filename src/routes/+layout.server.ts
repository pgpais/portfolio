import { getFeaturedProjects, loadContent } from '$lib/content/load';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = () => {
	// The default preview picture is the first Featured project's cover (plan P7).
	const [first] = getFeaturedProjects();
	if (!first) throw new Error('A Featured project is needed for the default preview picture.');
	return {
		site: loadContent().site,
		defaultCover: { slug: first.slug, src: first.cover.src, alt: first.cover.alt }
	};
};
