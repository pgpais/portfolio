import type { ContentFiles } from '../load';

export const mediaPaths = new Set(['media/cover.jpg', 'media/shot.png']);

export function projectData(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		title: 'Fixture Game',
		pitch: 'A fixture.',
		status: 'released',
		featured: false,
		order: 1,
		kind: 'game',
		accent: '#123abc',
		role: 'Programmer',
		teamSize: 3,
		period: { start: '2024-01', end: '2024-06' },
		skills: ['godot'],
		cover: { src: 'media/cover.jpg', alt: 'Cover' },
		media: [{ src: 'media/shot.png', alt: 'Shot', kind: 'image' }],
		links: [{ label: 'Steam', url: 'https://store.steampowered.com/app/1' }],
		outcome: 'Shipped.',
		contributions: [{ text: 'Built it.', skills: ['godot'] }],
		...overrides
	};
}

export const jamData = {
	title: 'Jam Game',
	pitch: 'Made in 48 hours.',
	status: 'jam',
	period: { start: '2023-04' },
	skills: ['unity'],
	links: []
};

export const siteYaml = `
name: Test Person
url: https://example.com
positioning: Programmer
engines: Godot
research: Papers
bio: A bio.
email: test@example.com
links:
  - label: GitHub
    url: https://github.com/example
availability:
  jobs: open
  freelance: available
  relocation: true
freelanceIntro: Remote work.
engagements:
  - { title: Milestones, summary: Fixed scope. }
startingFrom: 2000
contact:
  formKey: 11111111-1111-4111-8111-111111111111
  budgets:
    - Under 2000
  timelines:
    - Flexible
`;

export const skillsYaml = `
- { id: godot, label: Godot, group: Game Development }
- { id: unity, label: Unity, group: Game Development }
`;

export function publicationData(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		id: 'fixture-paper',
		title: 'A Fixture Paper',
		venue: 'Fixture Conference',
		published: '2024-05',
		authors: ['Test Person', 'Other Author'],
		doi: 'https://doi.org/10.1000/fixture',
		pdf: 'fixture-paper.pdf',
		award: 'Best Paper',
		project: 'fixture-game',
		...overrides
	};
}

export function timelineData(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		id: 'fixture-phd',
		title: 'PhD Researcher',
		organisation: 'Fixture University',
		kind: 'phd',
		period: { start: '2020-01', end: '2024-01' },
		summary: 'Researched fixtures.',
		...overrides
	};
}

export function serviceData(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		id: 'fixture-service',
		title: 'Fixture Service',
		summary: 'Does fixtures.',
		projects: ['fixture-game'],
		publications: ['fixture-paper'],
		skill: 'godot',
		...overrides
	};
}

export function testimonialData(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		quote: 'Great work.',
		author: 'Some Client',
		role: 'Producer',
		project: 'fixture-game',
		...overrides
	};
}

export const servicesYaml = `
- id: fixture-service
  title: Fixture Service
  summary: Does fixtures.
  projects: [fixture-game]
  skill: godot
`;

export function contentFiles(overrides: Partial<ContentFiles> = {}): ContentFiles {
	return {
		projects: { 'fixture-game': projectData() },
		deepDives: {},
		media: { 'fixture-game': mediaPaths },
		site: siteYaml,
		skills: skillsYaml,
		publications: '[]',
		timeline: '[]',
		services: servicesYaml,
		testimonials: '[]',
		research: new Set(),
		...overrides
	};
}
