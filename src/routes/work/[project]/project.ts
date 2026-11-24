import type { Project, Publication } from '$lib/content/schemas';

/** The Projects before and after `slug` in `/work` order, looping at both ends. */
export function neighbours<T extends Pick<Project, 'slug'>>(
	projects: T[],
	slug: string
): { previous: T; next: T } {
	const index = projects.findIndex((project) => project.slug === slug);
	if (index < 0) throw new Error(`Unknown Project: ${slug}`);
	return {
		previous: projects[(index - 1 + projects.length) % projects.length],
		next: projects[(index + 1) % projects.length]
	};
}

/** The Publications written about this Project (their `project` is its slug). */
export function relatedResearch(publications: Publication[], slug: string): Publication[] {
	return publications.filter((publication) => publication.project === slug);
}
