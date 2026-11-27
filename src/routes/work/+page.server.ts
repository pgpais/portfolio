import {
	getJamEntries,
	getProjects,
	getSite,
	getSkills,
	toCard,
	toJamRow
} from '$lib/content/load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const skills = getSkills();
	return {
		description: getSite().work.description,
		projects: getProjects().map(toCard),
		jamEntries: getJamEntries().map(toJamRow),
		skills,
		skillLabels: Object.fromEntries(skills.map((skill) => [skill.id, skill.label]))
	};
};
