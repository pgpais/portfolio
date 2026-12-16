import { describe, expect, it } from 'vitest';
import type { Availability } from '$lib/content/schemas';
import { freelanceStatus, startingFromText } from './freelance';

const withFreelance = (freelance: Availability['freelance']) =>
	({ jobs: 'open', freelance }) as Availability;

describe('freelanceStatus', () => {
	it('says new projects are being taken when available', () => {
		expect(freelanceStatus(withFreelance('available'))).toBe('Taking new projects.');
	});

	it('says availability is limited', () => {
		expect(freelanceStatus(withFreelance('limited'))).toBe(
			'Limited availability: taking a small number of projects.'
		);
	});

	it('says fully booked', () => {
		expect(freelanceStatus(withFreelance('booked'))).toBe(
			'Fully booked right now; get in touch about later dates.'
		);
	});
});

const TEMPLATE = 'Projects usually start from €{amount}.';

describe('startingFromText', () => {
	it('groups thousands', () => {
		expect(startingFromText(TEMPLATE, 2000)).toBe('Projects usually start from €2,000.');
	});

	it('has no separator under a thousand', () => {
		expect(startingFromText(TEMPLATE, 500)).toBe('Projects usually start from €500.');
	});

	it('gives no line without an amount', () => {
		expect(startingFromText(TEMPLATE, undefined)).toBeUndefined();
	});
});
