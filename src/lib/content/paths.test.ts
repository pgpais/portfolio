import { describe, expect, it } from 'vitest';
import { contentKey, extensionOf, mediaType } from './paths';

describe('paths', () => {
	it('mediaType maps every served image and video extension', () => {
		for (const extension of ['jpg', 'jpeg', 'png', 'webp', 'avif']) {
			expect(mediaType(`media/a.${extension}`)).toBe('image');
		}
		for (const extension of ['mp4', 'webm']) {
			expect(mediaType(`media/a.${extension}`)).toBe('video');
		}
	});

	it('mediaType returns undefined for types the site does not serve', () => {
		expect(mediaType('media/a.gif')).toBeUndefined();
		expect(mediaType('media/a.docx')).toBeUndefined();
		expect(mediaType('media/a')).toBeUndefined();
		expect(mediaType('media/a.JPG')).toBeUndefined();
	});

	it('extensionOf returns the extension without the dot', () => {
		expect(extensionOf('media/a.tar.gz')).toBe('gz');
		expect(extensionOf('media/a')).toBe('');
	});

	it('contentKey builds the glob key from slug and file', () => {
		expect(contentKey('my-game', 'media/cover.jpg')).toBe(
			'/src/content/projects/my-game/media/cover.jpg'
		);
		expect(contentKey('my-game', 'index.md')).toBe('/src/content/projects/my-game/index.md');
	});
});
