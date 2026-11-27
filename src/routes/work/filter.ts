import type { Skill } from '$lib/content/schemas';

/** The Project fields the filter reads. */
interface FilterableProject {
	contributions: { skills: { id: string }[] }[];
}

/** The Jam entry fields the filter reads. */
interface FilterableJamEntry {
	skills: string[];
}

/** Whether a Contribution carries the Skill tag. */
function hasSkill(contribution: { skills: { id: string }[] }, skill: string): boolean {
	return contribution.skills.some((tag) => tag.id === skill);
}

/** A Skill tag is known when a Contribution or a Jam entry carries it. */
function isInUse(
	projects: FilterableProject[],
	jamEntries: FilterableJamEntry[],
	skill: string
): boolean {
	return (
		projects.some((project) =>
			project.contributions.some((contribution) => hasSkill(contribution, skill))
		) || jamEntries.some((jamEntry) => jamEntry.skills.includes(skill))
	);
}

/**
 * Narrows `/work` to one Skill tag. A Project matches when a Contribution carries the tag (the
 * Project's own `skills` do not count) and keeps only those Contributions; a Jam entry matches on
 * its own `skills`. No tag, or a tag nothing carries, keeps everything.
 */
export function filterWork<P extends FilterableProject, J extends FilterableJamEntry>(
	projects: P[],
	jamEntries: J[],
	skill: string | null | undefined
): { projects: { project: P; contributions: P['contributions'] }[]; jamEntries: J[] } {
	if (!skill || !isInUse(projects, jamEntries, skill)) {
		return {
			projects: projects.map((project) => ({ project, contributions: project.contributions })),
			jamEntries
		};
	}
	return {
		projects: projects
			.map((project) => ({
				project,
				contributions: project.contributions.filter((contribution) => hasSkill(contribution, skill))
			}))
			.filter((entry) => entry.contributions.length > 0),
		jamEntries: jamEntries.filter((jamEntry) => jamEntry.skills.includes(skill))
	};
}

/** The Skill tags a Contribution or Jam entry uses, grouped as in `skills.yaml` (group by first appearance). */
export function tagsInUse(
	projects: FilterableProject[],
	jamEntries: FilterableJamEntry[],
	skills: Skill[]
): { group: string; tags: Skill[] }[] {
	const groups: { group: string; tags: Skill[] }[] = [];
	for (const skill of skills) {
		if (!isInUse(projects, jamEntries, skill.id)) continue;
		let entry = groups.find((candidate) => candidate.group === skill.group);
		if (!entry) groups.push((entry = { group: skill.group, tags: [] }));
		entry.tags.push(skill);
	}
	return groups;
}
