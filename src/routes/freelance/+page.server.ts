import {
	getProjectTitle,
	getPublications,
	getServices,
	getSite,
	getSkillLabel,
	getTestimonials
} from '$lib/content/load';
import { startingFromText } from './freelance';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const site = getSite();
	const publicationTitles = new Map(
		getPublications().map((publication) => [publication.id, publication.title])
	);
	// The build's reference checks guarantee every lookup below resolves.
	return {
		intro: site.freelance.intro,
		introNote: site.freelance.introNote,
		availability: site.availability,
		description: site.freelance.description,
		contactLine: site.freelance.contactLine,
		engagements: site.freelance.engagements,
		startingLine: startingFromText(site.freelance.startingFromText, site.freelance.startingFrom),
		services: getServices().map((service) => ({
			id: service.id,
			title: service.title,
			summary: service.summary,
			projects: service.projects.map((slug) => ({ slug, title: getProjectTitle(slug) })),
			publications: (service.publications ?? []).map((id) => ({
				id,
				title: publicationTitles.get(id) ?? id
			})),
			skill: service.skill ? { id: service.skill, label: getSkillLabel(service.skill) } : undefined
		})),
		testimonials: getTestimonials().map((testimonial) => ({
			quote: testimonial.quote,
			author: testimonial.author,
			authorRole: testimonial.authorRole,
			project: testimonial.project,
			projectTitle: testimonial.project ? getProjectTitle(testimonial.project) : undefined
		}))
	};
};
