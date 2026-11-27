import { getDefaultCover, getSite } from '$lib/content/load';
import type { LayoutServerLoad } from './$types';

// The shell every page needs: the name, URL, email and links, plus the default preview picture.
// A page that shows more (Availability, its own lines) loads it in its own server load.
export const load: LayoutServerLoad = () => {
	const { name, url, email, links } = getSite();
	return { name, url, email, links, defaultCover: getDefaultCover() };
};
