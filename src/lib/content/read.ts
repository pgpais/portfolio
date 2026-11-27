export interface ContentFiles {
	/** Project slug → `index.md` frontmatter. */
	projects: Record<string, unknown>;
	/** Project slug → Deep dive slug → frontmatter. */
	deepDives: Record<string, Record<string, unknown>>;
	/** Project slug → media paths as `media/<file>`. */
	media: Record<string, Set<string>>;
	site: string;
	skills: string;
	publications: string;
	timeline: string;
	services: string;
	testimonials: string;
	/** File names in `src/content/research/`. */
	research: Set<string>;
}

const PROJECT_PATH = /^\/src\/content\/projects\/([^/]+)\/(?:media\/)?([^/]+)$/;

/** Globs `src/content/` into raw parts. The glob arguments must stay string literals (Vite reads them statically). */
export function readContentFiles(): ContentFiles {
	const markdown = import.meta.glob<Record<string, unknown> | undefined>(
		'/src/content/projects/*/*.md',
		{ query: '?metadata', import: 'metadata', eager: true }
	);
	const mediaFiles = import.meta.glob('/src/content/projects/*/media/*');
	const researchFiles = import.meta.glob('/src/content/research/*');
	const yamlFiles = import.meta.glob<string>('/src/content/*.yaml', {
		query: '?raw',
		import: 'default',
		eager: true
	});

	const files: ContentFiles = {
		projects: {},
		deepDives: {},
		media: {},
		site: yamlFiles['/src/content/site.yaml'] ?? '',
		skills: yamlFiles['/src/content/skills.yaml'] ?? '',
		publications: yamlFiles['/src/content/publications.yaml'] ?? '',
		timeline: yamlFiles['/src/content/timeline.yaml'] ?? '',
		services: yamlFiles['/src/content/services.yaml'] ?? '',
		testimonials: yamlFiles['/src/content/testimonials.yaml'] ?? '',
		research: new Set()
	};
	for (const [path, metadata] of Object.entries(markdown)) {
		const [, projectSlug, fileName] = path.match(PROJECT_PATH) ?? [];
		const slug = fileName.replace(/\.md$/, '');
		if (slug === 'index') files.projects[projectSlug] = metadata ?? {};
		else (files.deepDives[projectSlug] ??= {})[slug] = metadata ?? {};
	}
	for (const path of Object.keys(researchFiles)) {
		files.research.add(path.slice(path.lastIndexOf('/') + 1));
	}
	for (const path of Object.keys(mediaFiles)) {
		const [, projectSlug, fileName] = path.match(PROJECT_PATH) ?? [];
		(files.media[projectSlug] ??= new Set()).add(`media/${fileName}`);
	}
	return files;
}
