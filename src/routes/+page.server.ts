import { getFeaturedProjects, getSite, getSkills } from '$lib/content/load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const site = getSite();
	return {
		description: site.home.description,
		lines: {
			positioning: site.home.positioning,
			bio: site.bio,
			engines: site.home.engines,
			research: site.home.research
		},
		availability: site.availability,
		projects: getFeaturedProjects().map((project) => ({
			slug: project.slug,
			title: project.title,
			pitch: project.pitch,
			role: project.role,
			period: project.period,
			status: project.status,
			accent: project.accent,
			skills: project.skills,
			links: project.links,
			cover: project.cover,
			contributions: project.contributions.map(({ text, skills }) => ({ text, skills }))
		})),
		skillLabels: Object.fromEntries(getSkills().map((skill) => [skill.id, skill.label]))
	};
};
