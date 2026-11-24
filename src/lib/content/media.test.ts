import { describe, expect, it } from 'vitest';
import { getCover, getMediaItem, mediaKey, researchKey } from './media';

describe('media', () => {
	it('mediaKey builds the glob key from slug and src', () => {
		expect(mediaKey('my-game', 'media/cover.jpg')).toBe(
			'/src/content/projects/my-game/media/cover.jpg'
		);
	});

	it('researchKey builds the glob key from the file name', () => {
		expect(researchKey('paper.pdf')).toBe('/src/content/research/paper.pdf');
	});

	it('getCover throws an Error naming the missing key', () => {
		expect(() => getCover('no-such-project', 'media/x.png')).toThrow(
			'/src/content/projects/no-such-project/media/x.png'
		);
	});

	it('getMediaItem throws naming the key for a missing video', () => {
		expect(() =>
			getMediaItem('no-such-project', { src: 'media/x.webm', alt: 'a', kind: 'video' })
		).toThrow('/src/content/projects/no-such-project/media/x.webm');
	});
});
