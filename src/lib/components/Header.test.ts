import { describe, expect, it } from 'vitest';
import { showsName } from './Header.svelte';

describe('showsName', () => {
	it('showsName is false on home', () => {
		expect(showsName('/')).toBe(false);
	});

	it('showsName is true on other pages', () => {
		for (const path of [
			'/work/',
			'/work/manbat/',
			'/cv/',
			'/research/',
			'/contact/',
			'/freelance/',
			'/404/'
		]) {
			expect(showsName(path), path).toBe(true);
		}
	});
});
