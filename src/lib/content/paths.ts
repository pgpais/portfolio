// The one owner of content paths, served file types and the id and URL patterns. Browser-safe: no Node
// APIs. `import.meta.glob` arguments must be string literals, so the globs in `read.ts` and `media.ts`
// repeat these extensions; keep them in step with the sets below.

/** Kebab-case ids and slugs: `game-design`, `netcode`. */
export const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** An external URL: `http:`, `https:` or protocol-relative. */
export const EXTERNAL = /^(?:https?:)?\/\//i;

/** The image types the site serves, without the dot. */
export const IMAGE_EXTENSIONS: ReadonlySet<string> = new Set([
	'jpg',
	'jpeg',
	'png',
	'webp',
	'avif'
]);
/** The video types the site serves, without the dot. */
export const VIDEO_EXTENSIONS: ReadonlySet<string> = new Set(['mp4', 'webm']);
/** The author PDF types the site serves, without the dot. */
export const PDF_EXTENSIONS: ReadonlySet<string> = new Set(['pdf']);

export const SITE_FILE = 'src/content/site.yaml';
export const SKILLS_FILE = 'src/content/skills.yaml';
export const PUBLICATIONS_FILE = 'src/content/publications.yaml';
export const TIMELINE_FILE = 'src/content/timeline.yaml';
export const SERVICES_FILE = 'src/content/services.yaml';
export const TESTIMONIALS_FILE = 'src/content/testimonials.yaml';

/** The repo path of a Project's `index.md`, as shown in problem lines. */
export const projectFile = (slug: string) => `src/content/projects/${slug}/index.md`;

/** The repo path of a Deep dive's Markdown file, as shown in problem lines. */
export const deepDiveFile = (projectSlug: string, slug: string) =>
	`src/content/projects/${projectSlug}/${slug}.md`;

/** The glob key of a file in a Project folder; `file` is relative, e.g. `media/cover.jpg` or `index.md`. */
export function contentKey(projectSlug: string, file: string): string {
	return `/src/content/projects/${projectSlug}/${file}`;
}

/** The file extension without the dot (`'jpg'`), or `''` when there is none. */
export function extensionOf(file: string): string {
	const dot = file.lastIndexOf('.');
	return dot < 0 ? '' : file.slice(dot + 1);
}

/** Whether a gallery file is served as an image or a video; `undefined` for any other type. */
export function mediaType(src: string): 'image' | 'video' | undefined {
	const extension = extensionOf(src);
	if (IMAGE_EXTENSIONS.has(extension)) return 'image';
	if (VIDEO_EXTENSIONS.has(extension)) return 'video';
	return undefined;
}

/**
 * A comparator for newest-first sorts, on the year (`'YYYY'`) `getYear` returns. Items from the same
 * year keep their order, because `Array.prototype.sort` is stable. Lives here, not in `load.ts`, because `/cv` runs it in the
 * browser and `load.ts` globs all content.
 */
export function newestFirst<T>(getYear: (item: T) => string): (a: T, b: T) => number {
	return (a, b) => getYear(b).localeCompare(getYear(a));
}
