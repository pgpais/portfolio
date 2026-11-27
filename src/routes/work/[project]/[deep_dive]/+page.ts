import { getDeepDiveBody, getOpenGraphImage } from '$lib/content/media';
import type { PageLoad } from './$types';

// A body component and a Picture can't come from a server load, so they are added here.
export const load: PageLoad = async ({ data }) => {
	const { cover, ...rest } = data;
	return {
		...rest,
		image: getOpenGraphImage(cover),
		Body: await getDeepDiveBody(data.project.slug, data.deepDive.slug)
	};
};
