import { getJamEntries, getProjects, getSite, getSkills } from '$lib/content/load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const skills = getSkills();
	return {
		description: getSite().home.positioning,
		projects: getProjects().map((project) => ({
			slug: project.slug,
			title: project.title,
			pitch: project.pitch,
			role: project.role,
			period: project.period,
			status: project.status,
			type: project.type,
			accent: project.accent,
			skills: project.skills,
			links: project.links,
			cover: project.cover,
			contributions: project.contributions.map(({ text, skills }) => ({ text, skills }))
		})),
		jamEntries: getJamEntries().map((jam) => ({
			slug: jam.slug,
			title: jam.title,
			pitch: jam.pitch,
			period: jam.period,
			skills: jam.skills,
			links: jam.links
		})),
		skills,
		skillLabels: Object.fromEntries(skills.map((skill) => [skill.id, skill.label]))
	};
};
