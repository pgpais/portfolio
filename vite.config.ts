import { enhancedImages } from '@sveltejs/enhanced-img';
import { sveltekit } from '@sveltejs/kit/vite';
import { mdsvex } from 'mdsvex';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [enhancedImages(), mdsvex({ extensions: ['.md'] }), sveltekit()],
	test: {
		include: ['src/**/*.test.ts']
	}
});
