import { withCoverPictures } from '$lib/content/media';
import type { PageLoad } from './$types';

// A Picture can't come from a server load, so each card's cover is added here.
export const load: PageLoad = async ({ data }) => {
	return { ...data, projects: withCoverPictures(data.projects) };
};
