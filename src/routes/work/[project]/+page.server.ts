import { error } from '@sveltejs/kit';
import { getProjects, getPublications, getSite, getSkills, tryGetProject } from '$lib/content/load';
import { neighbours, relatedResearch } from './project';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	getProjects().map((project) => ({ project: project.slug }));

export const load: PageServerLoad = ({ params }) => {
	const project = tryGetProject(params.project);
	if (!project) error(404, 'Project not found');

	const { previous, next } = neighbours(getProjects(), project.slug);
	const labels = new Map(getSkills().map((skill) => [skill.id, skill.label]));

	return {
		siteName: getSite().name,
		project: {
			slug: project.slug,
			title: project.title,
			pitch: project.pitch,
			role: project.role,
			teamSize: project.teamSize,
			period: project.period,
			status: project.status,
			kind: project.kind,
			accent: project.accent,
			cover: project.cover,
			media: project.media,
			links: project.links,
			contributions: project.contributions.map((contribution) => ({
				text: contribution.text,
				skills: contribution.skills.map((id) => ({ id, label: labels.get(id) ?? id })),
				deepDive: contribution.deepDive
			}))
		},
		previous: { slug: previous.slug, title: previous.title },
		next: { slug: next.slug, title: next.title },
		research: relatedResearch(getPublications(), project.slug).map(
			({ id, title, venue, published, doi }) => ({ id, title, venue, published, doi })
		)
	};
};
