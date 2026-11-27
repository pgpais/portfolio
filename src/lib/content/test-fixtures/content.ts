import type { ContentFiles } from '../read';
import type {
	DeepDiveInput,
	JamEntryInput,
	ProjectInput,
	PublicationInput,
	ServiceInput,
	TestimonialInput,
	TimelineEntryInput
} from '../schemas';

export const mediaPaths = new Set(['media/cover.jpg', 'media/shot.png']);

export function projectData(overrides: Record<string, unknown> = {}): ProjectInput {
	const data: ProjectInput = {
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
		contributions: [{ text: 'Built it.', skills: ['godot'] }]
	};
	return { ...data, ...overrides } as ProjectInput;
}

export function deepDiveData(overrides: Record<string, unknown> = {}): DeepDiveInput {
	const data: DeepDiveInput = {
		title: 'Netcode',
		summary: 'How sync works.',
		published: '2026-10-05',
		skills: ['unity']
	};
	return { ...data, ...overrides } as DeepDiveInput;
}

export const jamData: JamEntryInput = {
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

export function publicationData(overrides: Record<string, unknown> = {}): PublicationInput {
	const data: PublicationInput = {
		id: 'fixture-paper',
		title: 'A Fixture Paper',
		venue: 'Fixture Conference',
		published: '2024-05',
		authors: ['Test Person', 'Other Author'],
		doi: 'https://doi.org/10.1000/fixture',
		pdf: 'fixture-paper.pdf',
		award: 'Best Paper',
		project: 'fixture-game'
	};
	return { ...data, ...overrides } as PublicationInput;
}

export function timelineData(overrides: Record<string, unknown> = {}): TimelineEntryInput {
	const data: TimelineEntryInput = {
		id: 'fixture-phd',
		title: 'PhD Researcher',
		organisation: 'Fixture University',
		kind: 'phd',
		period: { start: '2020-01', end: '2024-01' },
		summary: 'Researched fixtures.'
	};
	return { ...data, ...overrides } as TimelineEntryInput;
}

export function serviceData(overrides: Record<string, unknown> = {}): ServiceInput {
	const data: ServiceInput = {
		id: 'fixture-service',
		title: 'Fixture Service',
		summary: 'Does fixtures.',
		projects: ['fixture-game'],
		publications: ['fixture-paper'],
		skill: 'godot'
	};
	return { ...data, ...overrides } as ServiceInput;
}

export function testimonialData(overrides: Record<string, unknown> = {}): TestimonialInput {
	const data: TestimonialInput = {
		quote: 'Great work.',
		author: 'Some Client',
		role: 'Producer',
		project: 'fixture-game'
	};
	return { ...data, ...overrides } as TestimonialInput;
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
		projects: { 'fixture-game': projectData({ featured: true }) },
		deepDives: { 'fixture-game': { netcode: deepDiveData() } },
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
