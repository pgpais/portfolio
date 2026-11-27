import { getSite } from '$lib/content/load';
import { findLinkedIn } from './contact';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const site = getSite();
	const { formKey, budgets, timelines } = site.contact;
	return {
		email: site.email,
		linkedIn: findLinkedIn(site.links),
		availability: site.availability,
		contact: { formKey, budgets, timelines },
		description: site.contact.description,
		freelanceLine: site.contact.freelanceLine
	};
};
