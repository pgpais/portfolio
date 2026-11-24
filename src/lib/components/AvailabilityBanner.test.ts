import { describe, expect, it } from 'vitest';
import type { Availability } from '$lib/content/schemas';
import { freelanceClause, permanentClause } from './AvailabilityBanner.svelte';

const open: Availability = { jobs: 'open', freelance: 'available', relocation: true };

describe('permanentClause', () => {
	it('permanent clause mentions relocation when relocation is true', () => {
		expect(permanentClause(open)).toBe('Open to permanent roles (on-site, remote or relocation).');
	});

	it('permanent clause is plain when relocation is false', () => {
		expect(permanentClause({ ...open, relocation: false })).toBe('Open to permanent roles.');
	});

	it('permanent clause adds the available-from month', () => {
		expect(permanentClause({ ...open, relocation: false, availableFrom: '2026-09' })).toBe(
			'Open to permanent roles. Available from Sep 2026.'
		);
	});

	it('no permanent clause when jobs is not-looking', () => {
		expect(permanentClause({ ...open, jobs: 'not-looking' })).toBeUndefined();
	});
});

describe('freelanceClause', () => {
	it('freelance clause says Also when jobs is open', () => {
		expect(freelanceClause(open)).toBe('Also taking select freelance projects');
	});

	it('freelance clause drops Also when jobs is not-looking', () => {
		expect(freelanceClause({ ...open, jobs: 'not-looking' })).toBe(
			'Taking select freelance projects'
		);
	});

	it('limited reads like available', () => {
		expect(freelanceClause({ ...open, freelance: 'limited' })).toBe(freelanceClause(open));
	});

	it('booked hides the freelance clause', () => {
		expect(freelanceClause({ ...open, freelance: 'booked' })).toBeUndefined();
	});
});
