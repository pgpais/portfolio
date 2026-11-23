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
import { contentFiles, jamData, mediaPaths, projectData, siteYaml } from './test-fixtures/content';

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

	it('checkReferences reports unknown Skill tags in Jam entries and Deep dives', () => {
		const problems = checkReferences(
			content({
				jamEntries: [jam('jam-game', '2023-04')],
				deepDives: {
					'fixture-game': [
						{
							title: 'Netcode',
							summary: 'How sync works.',
							published: '2026-10-05',
							skills: ['netcode'],
							slug: 'netcode',
							projectSlug: 'fixture-game'
						}
					]
				}
			})
		);
		expect(problems).toEqual([
			'src/content/projects/jam-game/index.md: skills.0: unknown Skill tag "unity"',
			'src/content/projects/fixture-game/netcode.md: skills.0: unknown Skill tag "netcode"'
		]);
	});

	it('returns sorted content when every file is valid', () => {
		const result = buildContent(
			contentFiles({
				projects: {
					'fixture-game': projectData(),
					'featured-game': projectData({ featured: true, order: 5 }),
					'jam-game': { ...jamData }
				},
				media: { 'fixture-game': mediaPaths, 'featured-game': mediaPaths }
			})
		);
		expect(result.projects.map((p) => p.slug)).toEqual(['featured-game', 'fixture-game']);
		expect(result.jamEntries.map((j) => j.slug)).toEqual(['jam-game']);
		expect(result.site.bio).toBe('A bio.');
	});

	it('still checks Skill tags when skills.yaml is an empty list', () => {
		expect(() => buildContent(contentFiles({ skills: '[]' }))).toThrow(
			'src/content/projects/fixture-game/index.md: skills.0: unknown Skill tag "godot"'
		);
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

	it('parseSite requires bio, engines and research', () => {
		const text = siteYaml.replace(/^(bio|engines|research):.*\n/gm, '');
		const fields = parseSite(text).problems.map((problem) => problem.split(': ')[1]);
		expect(fields).toEqual(expect.arrayContaining(['bio', 'engines', 'research']));
	});

	it('parseSite refuses non-https links', () => {
		const result = parseSite(siteYaml.replace('https://github.com', 'http://github.com'));
		expect(result.problems).toEqual(['src/content/site.yaml: links.0.url: must be an https: URL']);
	});

	it('parseSkills refuses ids that are not kebab-case', () => {
		const result = parseSkills('- { id: Game_Dev, label: Game dev, group: Game Development }');
		expect(result.problems).toEqual(['src/content/skills.yaml: 0.id: must be a kebab-case id']);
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
