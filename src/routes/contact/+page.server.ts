import { getSite } from '$lib/content/load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const site = getSite();
	return {
		email: site.email,
		linkedIn: site.links.find((link) => link.label === 'LinkedIn'),
		availability: site.availability,
		contact: site.contact,
		siteName: site.name,
		description: site.home.positioning
	};
};
