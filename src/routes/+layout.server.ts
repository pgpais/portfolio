import { getFeaturedProjects, getSite } from '$lib/content/load';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = () => {
	// The default preview picture is the first Featured project's cover (plan P7); the loader checks
	// that a Featured project exists.
	const [first] = getFeaturedProjects();
	return {
		site: getSite(),
		defaultCover: { slug: first.slug, src: first.cover.src, alt: first.cover.alt }
	};
};
