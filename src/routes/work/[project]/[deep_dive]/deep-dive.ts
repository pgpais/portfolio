import type { Project } from '$lib/content/schemas';

/** The 1-based position of the Contribution that names this Deep dive, or undefined when none does. */
export function findContributionIndex(
	project: Pick<Project, 'contributions'>,
	deepDiveSlug: string
): number | undefined {
	const index = project.contributions.findIndex(
		(contribution) => contribution.deepDive === deepDiveSlug
	);
	return index < 0 ? undefined : index + 1;
}
