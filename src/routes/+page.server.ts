import { getFeaturedProjects, getSite, toCard } from '$lib/content/load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const site = getSite();
	return {
		description: site.home.description,
		lines: {
			positioning: site.home.positioning,
			bio: site.bio,
			engines: site.home.engines,
			research: site.home.research
		},
		availability: site.availability,
		projects: getFeaturedProjects().map(toCard)
	};
};
