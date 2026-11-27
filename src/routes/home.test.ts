import { describe, expect, it } from 'vitest';
import { jsonLdScript, personJsonLd } from './home';

const site = {
	name: 'Ada Lovelace',
	url: 'https://ada.example',
	home: { positioning: 'Gameplay programmer' },
	links: [
		{ label: 'GitHub', url: 'https://github.com/ada' },
		{ label: 'LinkedIn', url: 'https://linkedin.com/in/ada' }
	],
	email: 'ada@example.com'
};

describe('personJsonLd', () => {
	it('describes a Person from the site', () => {
		expect(personJsonLd(site)).toEqual({
			'@context': 'https://schema.org',
			'@type': 'Person',
			name: 'Ada Lovelace',
			url: 'https://ada.example',
			jobTitle: 'Gameplay programmer',
			sameAs: ['https://github.com/ada', 'https://linkedin.com/in/ada']
		});
	});

	it('leaves the email out', () => {
		expect(JSON.stringify(personJsonLd(site))).not.toContain('ada@example.com');
	});
});

describe('jsonLdScript', () => {
	it('escapes < so a value cannot close the script element', () => {
		expect(jsonLdScript({ name: '</script><b>' })).not.toContain('<');
	});
});
