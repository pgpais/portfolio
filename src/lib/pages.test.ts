import { describe, expect, it } from 'vitest';
import { pageLabel } from './pages';

describe('pageLabel', () => {
	it('is the label of a listed page', () => {
		expect(pageLabel('/work/')).toBe('Work');
	});

	it('throws for a path that is not listed', () => {
		expect(() => pageLabel('/nope/')).toThrow('No page /nope/ in PAGES');
	});
});
