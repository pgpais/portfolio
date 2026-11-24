import { getCover } from '$lib/content/media';
import type { LayoutLoad } from './$types';

export const prerender = true;

// A Picture can't come from a server load, so the default preview picture's URL is made here.
export const load: LayoutLoad = ({ data }) => {
	const { defaultCover, ...rest } = data;
	return {
		...rest,
		defaultImage: getCover(defaultCover.slug, defaultCover.src).img.src,
		defaultImageAlt: defaultCover.alt
	};
};
