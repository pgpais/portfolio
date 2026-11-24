import {
	getProjects,
	getPublications,
	getServices,
	getSite,
	getSkills,
	getTestimonials
} from '$lib/content/load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const site = getSite();
	const projectTitles = new Map(getProjects().map((project) => [project.slug, project.title]));
	const publicationTitles = new Map(
		getPublications().map((publication) => [publication.id, publication.title])
	);
	const skillLabels = new Map(getSkills().map((skill) => [skill.id, skill.label]));
	// The build's reference checks guarantee every lookup below resolves.
	return {
		intro: site.freelanceIntro,
		availability: site.availability,
		siteName: site.name,
		description: site.positioning,
		engagements: site.engagements,
		startingFrom: site.startingFrom,
		services: getServices().map((service) => ({
			id: service.id,
			title: service.title,
			summary: service.summary,
			projects: service.projects.map((slug) => ({ slug, title: projectTitles.get(slug) ?? slug })),
			publications: (service.publications ?? []).map((id) => ({
				id,
				title: publicationTitles.get(id) ?? id
			})),
			skill: service.skill
				? { id: service.skill, label: skillLabels.get(service.skill) ?? service.skill }
				: undefined
		})),
		testimonials: getTestimonials().map((testimonial) => ({
			quote: testimonial.quote,
			author: testimonial.author,
			role: testimonial.role,
			project: testimonial.project,
			projectTitle: testimonial.project ? projectTitles.get(testimonial.project) : undefined
		}))
	};
};
