import { getOpenGraphImage } from '$lib/content/media';
import type { LayoutLoad } from './$types';

export const prerender = true;
// Every page URL ends in a slash. `404/+page.ts` overrides it to emit build/404.html. The
// robots.txt and sitemap.xml endpoints also sit under this layout; they are files, not pages.
export const trailingSlash = 'always';

// A Picture can't come from a server load, so the default preview picture's URL is made here.
export const load: LayoutLoad = ({ data }) => {
	const { defaultCover, ...rest } = data;
	const image = getOpenGraphImage(defaultCover);
	return { ...rest, defaultImage: image.src, defaultImageAlt: image.alt };
};
