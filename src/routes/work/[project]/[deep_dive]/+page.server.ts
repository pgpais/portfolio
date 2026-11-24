import { error } from '@sveltejs/kit';
import { getSite, getSkills, loadContent, tryGetProject } from '$lib/content/load';
import { findContributionIndex } from './deep-dive';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	Object.entries(loadContent().deepDives).flatMap(([project, deepDives]) =>
		deepDives.map((deepDive) => ({ project, deep_dive: deepDive.slug }))
	);

export const load: PageServerLoad = ({ params }) => {
	const project = tryGetProject(params.project);
	const deepDive = loadContent().deepDives[params.project]?.find(
		(candidate) => candidate.slug === params.deep_dive
	);
	if (!project || !deepDive) error(404, 'Deep dive not found');

	const labels = new Map(getSkills().map((skill) => [skill.id, skill.label]));

	return {
		siteName: getSite().name,
		project: { slug: project.slug, title: project.title, accent: project.accent },
		deepDive: {
			slug: deepDive.slug,
			title: deepDive.title,
			summary: deepDive.summary,
			published: deepDive.published,
			updated: deepDive.updated,
			skills: deepDive.skills.map((id) => ({ id, label: labels.get(id) ?? id }))
		},
		cover: { slug: project.slug, src: project.cover.src, alt: project.cover.alt },
		contributionIndex: findContributionIndex(project, deepDive.slug)
	};
};
