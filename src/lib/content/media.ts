import type { Component } from 'svelte';
import type { Picture } from '@sveltejs/enhanced-img';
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

/** The glob key of a file in a Project folder; `src` is relative, e.g. `media/cover.jpg`. */
export function mediaKey(slug: string, src: string): string {
	return `/src/content/projects/${slug}/${src}`;
}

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
	return lookup(images, mediaKey(slug, src));
}

export function getMediaItem(slug: string, item: Pick<Media, 'src' | 'alt' | 'kind'>): MediaItem {
	const key = mediaKey(slug, item.src);
	return item.kind === 'image'
		? { kind: 'image', picture: lookup(images, key), alt: item.alt }
		: { kind: 'video', url: lookup(videos, key), alt: item.alt };
}

/** The Project's description body (the mdsvex component of `index.md`). */
export async function getProjectBody(slug: string): Promise<Component> {
	const load = lookup(projectBodies, mediaKey(slug, 'index.md'));
	return (await load()).default;
}

/** A Deep dive's body component. */
export async function getDeepDiveBody(projectSlug: string, slug: string): Promise<Component> {
	const load = lookup(deepDiveBodies, mediaKey(projectSlug, `${slug}.md`));
	return (await load()).default;
}

/** The URL of an author PDF in `src/content/research/`. */
export function getResearchPdf(file: string): string {
	return lookup(researchPdfs, researchKey(file));
}
