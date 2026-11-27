import { beforeEach, describe, expect, it, vi } from 'vitest';

const goto = vi.hoisted(() => vi.fn(() => Promise.resolve()));
const page = vi.hoisted(() => ({ url: new URL('http://localhost/work/?skill=old') }));
vi.mock('$app/navigation', () => ({ goto }));
vi.mock('$app/state', () => ({ page }));

import { readParam, setParam, workSkillHref } from './query';

describe('workSkillHref', () => {
	it('links to /work/ with the encoded id', () => {
		expect(workSkillHref('netcode')).toBe('/work/?skill=netcode');
		expect(workSkillHref('c++ & more')).toBe('/work/?skill=c%2B%2B%20%26%20more');
	});
});

describe('setParam', () => {
	beforeEach(() => goto.mockClear());

	it('sets the encoded parameter, keeping focus and scroll', async () => {
		await setParam('skill', 'a b');
		expect(goto).toHaveBeenCalledWith('?skill=a%20b', { keepFocus: true, noScroll: true });
	});

	it('clears the parameter with null', async () => {
		await setParam('skill', null);
		expect(goto).toHaveBeenCalledWith('/work/', { keepFocus: true, noScroll: true });
	});
});

describe('readParam', () => {
	it('reads the parameter, or null when missing', () => {
		expect(readParam('skill')).toBe('old');
		expect(readParam('order')).toBeNull();
	});
});
