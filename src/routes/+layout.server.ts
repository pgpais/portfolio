import { loadContent } from '$lib/content/load';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = () => {
	return { site: loadContent().site };
};
