import { describe, expect, it } from 'vitest';
import type { Project } from '$lib/content/schemas';
import { findContributionIndex } from './deep-dive';

const project = {
	contributions: [
		{ text: 'One', skills: [] },
		{ text: 'Two', skills: [], deepDive: 'netcode' }
	]
} as unknown as Project;

describe('findContributionIndex', () => {
	it('returns the Contribution that names the Deep dive', () => {
		expect(findContributionIndex(project, 'netcode')).toBe(2);
	});

	it('returns undefined for an unreferenced Deep dive', () => {
		expect(findContributionIndex(project, 'other')).toBeUndefined();
	});
});
