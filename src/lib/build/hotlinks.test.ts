import { describe, expect, it } from 'vitest';
import { findExternalMedia } from './hotlinks';

describe('findExternalMedia', () => {
	it('finds external img src', () => {
		expect(findExternalMedia('<IMG alt="" SRC=\'https://example.com/a.png\'>')).toEqual([
			'https://example.com/a.png'
		]);
	});

	it('finds external URLs inside srcset', () => {
		const html = '<img src="/a.png" srcset="/a.png 1x, http://cdn.test/a@2x.png 2x">';
		expect(findExternalMedia(html)).toEqual(['http://cdn.test/a@2x.png']);
	});

	it('finds video poster and source src', () => {
		const html =
			'<video poster="https://x.test/p.jpg"><source src="https://x.test/v.mp4" type="video/mp4"></video>';
		expect(findExternalMedia(html)).toEqual(['https://x.test/p.jpg', 'https://x.test/v.mp4']);
	});

	it('finds protocol-relative URLs', () => {
		expect(findExternalMedia('<img src="//cdn.test/a.png">')).toEqual(['//cdn.test/a.png']);
	});

	it('ignores local paths and anchor hrefs', () => {
		const html =
			'<a href="https://example.com">x</a><link href="https://fonts.test/a.css"><script src="https://x.test/a.js"></script><img src="/_app/a.png"><img src="media/b.jpg">';
		expect(findExternalMedia(html)).toEqual([]);
	});
});
