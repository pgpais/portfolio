import { describe, expect, it } from 'vitest';
import { findNestedLinks } from './nested-links';

describe('findNestedLinks', () => {
	it('finds an <a> inside an <a>', () => {
		expect(findNestedLinks('<a href="/a/">one <span><a href="/b/">two</a></span></a>')).toEqual([
			'/b/'
		]);
	});

	it('does not flag sibling links', () => {
		expect(findNestedLinks('<a href="/a/">one</a><a href="/b/">two</a>')).toEqual([]);
	});

	it('does not confuse other tags that start with a', () => {
		expect(findNestedLinks('<a href="/a/"><abbr>x</abbr><article></article></a>')).toEqual([]);
	});

	it('ignores script text', () => {
		expect(findNestedLinks('<a href="/a/">x</a><script>var s = "<a href=1>";</script>')).toEqual([]);
	});

	it('finds every nested link', () => {
		const html = '<a href="/a/"><a href="/b/"></a><a href=\'/c/\'></a></a>';
		expect(findNestedLinks(html)).toEqual(['/b/', '/c/']);
	});
});
