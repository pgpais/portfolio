import { describe, expect, it } from 'vitest';
import {
	buildContent,
	checkReferences,
	parseSite,
	parseSkills,
	sortJamEntries,
	sortProjects,
	type Content
} from './load';
import type { JamEntry, Project } from './schemas';
import { contentFiles, jamData, projectData, siteYaml } from './test-fixtures/content';

const project = (slug: string, overrides: Record<string, unknown> = {}) =>
	({ ...projectData(overrides), slug }) as Project;
const jam = (slug: string, start: string) => ({ ...jamData, period: { start }, slug }) as JamEntry;

function content(overrides: Partial<Content> = {}): Content {
	return {
		site: parseSite(siteYaml).value!,
		skills: [{ id: 'godot', label: 'Godot', group: 'Game Development' }],
		projects: [project('fixture-game')],
		jamEntries: [],
		deepDives: {},
		...overrides
	};
}

describe('content loading', () => {
	it('checkReferences reports unknown Skill tags with file and field', () => {
		const problems = checkReferences(
			content({
				projects: [
					project('fixture-game', {
						contributions: [{ text: 'Built it.', skills: ['godot', 'godto'] }]
					})
				]
			})
		);
		expect(problems).toEqual([
			'src/content/projects/fixture-game/index.md: contributions.0.skills.1: unknown Skill tag "godto"'
		]);
	});

	it('checkReferences reports a missing Deep dive reference', () => {
		const problems = checkReferences(
			content({
				projects: [
					project('fixture-game', {
						contributions: [{ text: 'Built it.', skills: ['godot'], deepDive: 'netcode' }]
					})
				]
			})
		);
		expect(problems).toEqual([
			'src/content/projects/fixture-game/index.md: contributions.0.deepDive: no Deep dive "netcode.md" in this Project folder'
		]);
	});

	it('reports every problem, not only the first', () => {
		const files = contentFiles({
			projects: {
				'fixture-game': projectData({ accent: 'blue', skills: ['nope'] }),
				Bad_Slug: { ...jamData }
			},
			site: siteYaml.replace('jobs: open', 'jobs: maybe')
		});
		let message = '';
		try {
			buildContent(files);
		} catch (error) {
			message = (error as Error).message;
		}
		expect(message).toContain('src/content/site.yaml: availability.jobs:');
		expect(message).toContain('src/content/projects/fixture-game/index.md: accent:');
		expect(message).toContain('src/content/projects/Bad_Slug/index.md: (folder):');
	});

	it('sorts Featured projects first, then by order, and Jam entries newest first', () => {
		const projects = sortProjects([
			project('c', { order: 1 }),
			project('b', { order: 2, featured: true }),
			project('a', { order: 1, featured: true }),
			project('d', { order: 0 })
		]);
		expect(projects.map((p) => p.slug)).toEqual(['a', 'b', 'd', 'c']);

		const jams = sortJamEntries([
			jam('old', '2019-03'),
			jam('new', '2023-11'),
			jam('mid', '2021-07')
		]);
		expect(jams.map((j) => j.slug)).toEqual(['new', 'mid', 'old']);
	});

	it('parseSite refuses an unknown Availability value', () => {
		const result = parseSite(siteYaml.replace('freelance: available', 'freelance: sometimes'));
		expect(result.problems).toEqual([
			'src/content/site.yaml: availability.freelance: must be available, limited or booked'
		]);
	});

	it('parseSkills refuses duplicate ids', () => {
		const result = parseSkills(`
- { id: godot, label: Godot, group: Game Development }
- { id: godot, label: Godot again, group: Game Development }
`);
		expect(result.problems).toEqual([
			'src/content/skills.yaml: 1.id: duplicate Skill tag id "godot"'
		]);
	});
});
