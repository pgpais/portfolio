import { describe, expect, it } from 'vitest';
import type { Picture } from '@sveltejs/enhanced-img';
import { getCover, getMediaItem, pickMedia, researchKey } from './media';

describe('media', () => {
	it('researchKey builds the glob key from the file name', () => {
		expect(researchKey('paper.pdf')).toBe('/src/content/research/paper.pdf');
	});

	it('getCover throws an Error naming the missing key', () => {
		expect(() => getCover('no-such-project', 'media/x.png')).toThrow(
			'/src/content/projects/no-such-project/media/x.png'
		);
	});

	it('getMediaItem throws naming the key for a missing video', () => {
		expect(() => getMediaItem('no-such-project', { src: 'media/x.webm', alt: 'a' })).toThrow(
			'/src/content/projects/no-such-project/media/x.webm'
		);
	});

	it('pickMedia gives a video item for a .webm src', () => {
		const item = { src: 'media/x.webm', alt: 'a' };
		expect(pickMedia('k', item, {}, { k: '/x.webm' })).toEqual({
			kind: 'video',
			url: '/x.webm',
			alt: 'a'
		});
	});

	it('pickMedia gives an image item for a .png src', () => {
		const item = { src: 'media/x.png', alt: 'a' };
		const picture = { img: { src: '/x.png', w: 1, h: 1 }, sources: {} } as Picture;
		expect(pickMedia('k', item, { k: picture }, {})).toEqual({
			kind: 'image',
			picture,
			alt: 'a'
		});
	});
});
