import { describe, expect, it } from 'vitest';
import { formatDate, formatMonth, formatPeriod, KIND_LABELS, STATUS_LABELS } from './labels';

describe('labels', () => {
	it('formatMonth writes the short month and year', () => {
		expect(formatMonth('2026-09')).toBe('Sep 2026');
	});

	it('formatPeriod writes an ended period', () => {
		expect(formatPeriod({ start: '2024-09', end: '2025-03' })).toBe('Sep 2024 – Mar 2025');
	});

	it('formatPeriod writes an ongoing period as present', () => {
		expect(formatPeriod({ start: '2024-09' })).toBe('Sep 2024 – present');
	});

	it('formatDate writes day, short month and year', () => {
		expect(formatDate('2026-03-14')).toBe('14 Mar 2026');
		expect(formatDate('2026-03-04')).toBe('4 Mar 2026');
	});

	it('status and kind labels are readable', () => {
		expect(STATUS_LABELS['in-development']).toBe('In development');
		expect(KIND_LABELS['research-software']).toBe('Research software');
	});
});
