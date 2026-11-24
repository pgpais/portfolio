import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** Routes allowed to prerender no pages: the Deep dive route is empty until the first Deep dive exists. */
const MAY_BE_EMPTY = ['/work/[project]/[deep_dive]'];

/** @type {import('@sveltejs/kit').Config} */
const config = {
	extensions: ['.svelte', '.md'],
	preprocess: vitePreprocess(),
	kit: {
		// No SPA fallback: every page is prerendered, and src/routes/404 builds a static 404.html.
		adapter: adapter({
			pages: 'build',
			assets: 'build'
		}),
		// Absolute asset paths, so 404.html loads its CSS and JS at any URL depth on GitHub Pages.
		paths: {
			relative: false
		},
		prerender: {
			entries: ['*'],
			handleHttpError: 'fail',
			handleMissingId: 'fail',
			handleUnseenRoutes: ({ routes, message }) => {
				if (routes.some((route) => !MAY_BE_EMPTY.includes(route))) throw new Error(message);
			}
		}
	}
};

export default config;
