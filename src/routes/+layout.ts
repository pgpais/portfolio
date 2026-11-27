import { getOpenGraphImage } from '$lib/content/media';
import type { LayoutLoad } from './$types';

export const prerender = true;
// Every page URL ends in a slash; only `404/+page.ts` overrides it, to emit build/404.html.
export const trailingSlash = 'always';

// A Picture can't come from a server load, so the default preview picture's URL is made here.
export const load: LayoutLoad = ({ data }) => {
	const { defaultCover, ...rest } = data;
	const image = getOpenGraphImage(defaultCover);
	return { ...rest, defaultImage: image.src, defaultImageAlt: image.alt };
};
