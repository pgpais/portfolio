import type { Component } from 'svelte';
import type { Picture } from '@sveltejs/enhanced-img';
import { contentKey, mediaType } from './paths';
import type { Media } from './schemas';

// Pages read content only through the loading module (M5 plan, decision P7). The globs live here because a
// Picture, a URL map or a Component cannot come from a server load. Browser-safe: no Node APIs.

const images = import.meta.glob<Picture>(
	'/src/content/projects/*/media/*.{jpg,jpeg,png,webp,avif}',
	{
		eager: true,
		query: { enhanced: true },
		import: 'default'
	}
);
const videos = import.meta.glob<string>('/src/content/projects/*/media/*.{mp4,webm}', {
	eager: true,
	query: '?url',
	import: 'default'
});
const researchPdfs = import.meta.glob<string>('/src/content/research/*.pdf', {
	eager: true,
	query: '?url',
	import: 'default'
});
const projectBodies = import.meta.glob<{ default: Component }>('/src/content/projects/*/index.md');
const deepDiveBodies = import.meta.glob<{ default: Component }>([
	'/src/content/projects/*/*.md',
	'!/src/content/projects/*/index.md'
]);

export type MediaItem =
	{ kind: 'image'; picture: Picture; alt: string } | { kind: 'video'; url: string; alt: string };

/** The glob key of an author PDF in `src/content/research/`. */
export function researchKey(file: string): string {
	return `/src/content/research/${file}`;
}

function lookup<T>(map: Record<string, T>, key: string): T {
	if (!(key in map)) throw new Error(`Media not found: ${key}`);
	return map[key];
}

/** The enhanced Picture for a Project's cover (what `<enhanced:img src={...}>` accepts). */
export function getCover(slug: string, src: string): Picture {
	return lookup(images, contentKey(slug, src));
}

/** Adds each Project's cover Picture; a Picture can't come from a server load. */
export function withCoverPictures<T extends { slug: string; cover: { src: string } }>(
	projects: T[]
): (T & { picture: Picture })[] {
	return projects.map((project) => ({
		...project,
		picture: getCover(project.slug, project.cover.src)
	}));
}

/** The Open Graph picture of a cover: its image URL and alt text. */
export function getOpenGraphImage(cover: { slug: string; src: string; alt: string }): {
	src: string;
	alt: string;
} {
	return { src: getCover(cover.slug, cover.src).img.src, alt: cover.alt };
}

/** An image or a video item by the file extension of `item.src`, found by `key` in the matching map. */
export function pickMedia(
	key: string,
	item: Media,
	pictures: Record<string, Picture>,
	urls: Record<string, string>
): MediaItem {
	return mediaType(item.src) === 'image'
		? { kind: 'image', picture: lookup(pictures, key), alt: item.alt }
		: { kind: 'video', url: lookup(urls, key), alt: item.alt };
}

export function getMediaItem(slug: string, item: Media): MediaItem {
	return pickMedia(contentKey(slug, item.src), item, images, videos);
}

/** The Project's description body (the mdsvex component of `index.md`). */
export async function getProjectBody(slug: string): Promise<Component> {
	const load = lookup(projectBodies, contentKey(slug, 'index.md'));
	return (await load()).default;
}

/** A Deep dive's body component. */
export async function getDeepDiveBody(projectSlug: string, slug: string): Promise<Component> {
	const load = lookup(deepDiveBodies, contentKey(projectSlug, `${slug}.md`));
	return (await load()).default;
}

/** The URL of an author PDF in `src/content/research/`. */
export function getResearchPdf(file: string): string {
	return lookup(researchPdfs, researchKey(file));
}
