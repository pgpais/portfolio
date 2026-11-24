import { getCover, getDeepDiveBody } from '$lib/content/media';
import type { PageLoad } from './$types';

export const trailingSlash = 'always';

// A body component and a Picture can't come from a server load, so they are added here.
export const load: PageLoad = async ({ data }) => {
	const { cover, ...rest } = data;
	return {
		...rest,
		coverUrl: getCover(cover.slug, cover.src).img.src,
		coverAlt: cover.alt,
		Body: await getDeepDiveBody(data.project.slug, data.deepDive.slug)
	};
};
