import { describe, expect, it } from 'vitest';
import { authorList } from './research';

describe('authorList', () => {
	it('marks the author equal to the site name', () => {
		expect(authorList(['Ada', 'Pedro Pais', 'Bo'], 'Pedro Pais')).toEqual([
			{ name: 'Ada', isSite: false },
			{ name: 'Pedro Pais', isSite: true },
			{ name: 'Bo', isSite: false }
		]);
	});

	it('marks none when the site name is absent', () => {
		expect(authorList(['Ada', 'Bo'], 'Pedro Pais').some((author) => author.isSite)).toBe(false);
	});
});
