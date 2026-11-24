import { getDeepDiveBody } from '$lib/content/media';
import type { PageLoad } from './$types';

export const trailingSlash = 'always';

// A body component can't come from a server load, so it is added here.
export const load: PageLoad = async ({ data }) => ({
	...data,
	Body: await getDeepDiveBody(data.project.slug, data.deepDive.slug)
});
