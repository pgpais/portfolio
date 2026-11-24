import {
	getJamEntries,
	getProjects,
	getPublications,
	getSite,
	getTimeline
} from '$lib/content/load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const site = getSite();
	return {
		siteName: site.name,
		bio: site.bio,
		availability: site.availability,
		description: site.positioning,
		projects: getProjects().map((project) => ({
			slug: project.slug,
			title: project.title,
			pitch: project.pitch,
			role: project.role,
			period: project.period,
			kind: project.kind
		})),
		timeline: getTimeline().map((entry) => ({
			id: entry.id,
			title: entry.title,
			organisation: entry.organisation,
			kind: entry.kind,
			period: entry.period,
			summary: entry.summary
		})),
		jamEntries: getJamEntries().map((jam) => ({
			slug: jam.slug,
			title: jam.title,
			pitch: jam.pitch,
			period: jam.period,
			skills: jam.skills,
			links: jam.links
		})),
		publications: getPublications().map((publication) => ({
			id: publication.id,
			title: publication.title,
			venue: publication.venue,
			published: publication.published,
			award: publication.award
		}))
	};
};
