import { getCover } from '$lib/content/media';
import type { PageLoad } from './$types';

export const trailingSlash = 'always';

// A Picture can't come from a server load, so each card's cover is added here.
export const load: PageLoad = async ({ data }) => {
	return {
		...data,
		projects: data.projects.map((project) => ({
			...project,
			picture: getCover(project.slug, project.cover.src)
		}))
	};
};
