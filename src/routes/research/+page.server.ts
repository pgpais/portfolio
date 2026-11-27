import { getProjects, getPublications, getSite } from '$lib/content/load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const site = getSite();
	// getPublications() is already newest first (Decision 0016).
	const titles = new Map(getProjects().map((project) => [project.slug, project.title]));
	return {
		intro: site.research.intro,
		siteName: site.name,
		description: site.home.positioning,
		publications: getPublications().map((publication) => ({
			id: publication.id,
			title: publication.title,
			venue: publication.venue,
			year: publication.year,
			authors: publication.authors,
			doi: publication.doi,
			pdf: publication.pdf,
			award: publication.award,
			project: publication.project,
			projectTitle: publication.project ? titles.get(publication.project) : undefined
		}))
	};
};
