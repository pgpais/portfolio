import { describe, expect, it } from 'vitest';
import { formatDate, formatMonth, formatPeriod, TYPE_LABELS, STATUS_LABELS } from './labels';

describe('labels', () => {
	it('formatMonth writes the short month and year', () => {
		expect(formatMonth('2026-09')).toBe('Sep 2026');
	});

	it('formatPeriod writes two years', () => {
		expect(formatPeriod({ start: '2021', end: '2023' })).toBe('2021 – 2023');
	});

	it('formatPeriod writes one year when start and end are equal', () => {
		expect(formatPeriod({ start: '2025', end: '2025' })).toBe('2025');
	});

	it('formatPeriod writes an ongoing period as present', () => {
		expect(formatPeriod({ start: '2025', end: 'current' })).toBe('2025 – present');
	});

	it('formatDate writes day, short month and year', () => {
		expect(formatDate('2026-03-14')).toBe('14 Mar 2026');
		expect(formatDate('2026-03-04')).toBe('4 Mar 2026');
	});

	it('status and type labels are readable', () => {
		expect(STATUS_LABELS['in-development']).toBe('In development');
		expect(TYPE_LABELS['research-software']).toBe('Research software');
	});
});
