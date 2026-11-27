import { describe, expect, it } from 'vitest';
import type { JamEntry, Project, Skill } from '$lib/content/schemas';
import { jamData, projectData } from '$lib/content/test-fixtures/content';
import { filterWork, tagsInUse } from './filter';

function project(slug: string, overrides: Record<string, unknown> = {}): Project {
	return { ...projectData(overrides), slug } as unknown as Project;
}

const jam = (slug: string, skills: string[]): JamEntry =>
	({ ...jamData, slug, skills }) as unknown as JamEntry;

const godotOnly = project('godot-only'); // skills and Contribution: godot
const mixed = project('mixed', {
	skills: ['godot'],
	contributions: [
		{ text: 'Netcode.', skills: ['networking'] },
		{ text: 'Menus.', skills: ['godot'] },
		{ text: 'Sync.', skills: ['networking', 'godot'] }
	]
});
const tagOnly = project('tag-only', {
	skills: ['networking'],
	contributions: [{ text: 'Menus.', skills: ['godot'] }]
});
const projects = [godotOnly, mixed, tagOnly];
const jams = [jam('a-jam', ['unity']), jam('b-jam', ['networking'])];

describe('filterWork', () => {
	it('no skill returns every Project and Jam entry', () => {
		const result = filterWork(projects, jams, null);
		expect(result.projects.map((entry) => entry.project.slug)).toEqual([
			'godot-only',
			'mixed',
			'tag-only'
		]);
		expect(result.projects[1].contributions).toHaveLength(3);
		expect(result.jamEntries).toEqual(jams);
	});

	it('skill keeps Projects with a matching Contribution and lists only those Contributions', () => {
		const result = filterWork(projects, jams, 'networking');
		expect(result.projects.map((entry) => entry.project.slug)).toEqual(['mixed']);
		expect(result.projects[0].contributions.map((c) => c.text)).toEqual(['Netcode.', 'Sync.']);
	});

	it('a Project whose skills have the tag but no Contribution does not match', () => {
		const result = filterWork(projects, jams, 'networking');
		expect(result.projects.map((entry) => entry.project.slug)).not.toContain('tag-only');
	});

	it('Jam entries match their own skills', () => {
		expect(filterWork(projects, jams, 'unity').jamEntries.map((j) => j.slug)).toEqual(['a-jam']);
		expect(filterWork(projects, jams, 'networking').jamEntries.map((j) => j.slug)).toEqual([
			'b-jam'
		]);
	});

	it('unknown skill returns everything', () => {
		const result = filterWork(projects, jams, 'nope');
		expect(result.projects).toHaveLength(3);
		expect(result.jamEntries).toEqual(jams);
	});
});

describe('tagsInUse', () => {
	it('lists only used tags, grouped in skills.yaml order', () => {
		const skills: Skill[] = [
			{ id: 'csharp', label: 'C#', group: 'Programming Languages' },
			{ id: 'godot', label: 'Godot', group: 'Game Development' },
			{ id: 'unused', label: 'Unused', group: 'Game Development' },
			{ id: 'unity', label: 'Unity', group: 'Game Development' },
			{ id: 'networking', label: 'Networking', group: 'Game Development' },
			{ id: 'svelte', label: 'Svelte', group: 'Libraries' }
		];
		const result = tagsInUse(projects, jams, skills);
		expect(result.map((entry) => entry.group)).toEqual(['Game Development']);
		expect(result[0].tags.map((tag) => tag.id)).toEqual(['godot', 'unity', 'networking']);
	});
});
