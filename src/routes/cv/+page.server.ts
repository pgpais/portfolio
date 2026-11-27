import {
	getJamEntries,
	getProjects,
	getPublications,
	getSite,
	getTimeline,
	toJamRow
} from '$lib/content/load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const site = getSite();
	return {
		hiringLine: site.cv.hiringLine,
		bio: site.bio,
		availability: site.availability,
		description: site.cv.description,
		projects: getProjects().map((project) => ({
			slug: project.slug,
			title: project.title,
			pitch: project.pitch,
			role: project.role,
			period: project.period,
			projectType: project.type
		})),
		timeline: getTimeline().map((entry) => ({
			id: entry.id,
			title: entry.title,
			organisation: entry.organisation,
			category: entry.category,
			period: entry.period,
			summary: entry.summary
		})),
		jamEntries: getJamEntries().map(toJamRow),
		publications: getPublications().map((publication) => ({
			id: publication.id,
			title: publication.title,
			venue: publication.venue,
			year: publication.year,
			award: publication.award
		}))
	};
};
