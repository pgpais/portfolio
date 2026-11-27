import { describe, expect, it } from 'vitest';
import { externalLinkAttributes, externalLinkName } from './ExternalLink.svelte';

describe('externalLinkAttributes', () => {
	it('opens a new tab and drops the opener', () => {
		expect(externalLinkAttributes()).toEqual({ target: '_blank', rel: 'noopener' });
	});
});

describe('externalLinkName', () => {
	it('has no name of its own without a label', () => {
		expect(externalLinkName(undefined)).toBeUndefined();
	});
	it('keeps the new-tab note after the label', () => {
		expect(externalLinkName('Released, open on itch.io')).toBe(
			'Released, open on itch.io (opens in new tab)'
		);
	});
});
