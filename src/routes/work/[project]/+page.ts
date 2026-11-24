import { getCover, getMediaItem, getProjectBody } from '$lib/content/media';
import type { PageLoad } from './$types';

export const trailingSlash = 'always';

// A Picture, a media URL and a body component can't come from a server load, so they are added here.
export const load: PageLoad = async ({ data }) => {
	const { slug, cover, media } = data.project;
	return {
		...data,
		picture: getCover(slug, cover.src),
		mediaItems: media.map((item) => getMediaItem(slug, item)),
		Body: await getProjectBody(slug)
	};
};
