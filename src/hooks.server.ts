import { building } from '$app/environment';
import type { Handle } from '@sveltejs/kit';
import { findExternalMedia } from '$lib/build/hotlinks';
import { findNestedLinks } from '$lib/build/nested-links';

export const handle: Handle = async ({ event, resolve }) => {
	if (!building) return resolve(event);

	let html = '';
	return resolve(event, {
		transformPageChunk: ({ html: chunk, done }) => {
			html += chunk;
			if (done) {
				const urls = findExternalMedia(html);
				if (urls.length > 0) {
					throw new Error(`External media on ${event.url.pathname}: ${urls.join(', ')}`);
				}
				const nested = findNestedLinks(html);
				if (nested.length > 0) {
					throw new Error(`Nested links on ${event.url.pathname}: ${nested.join(', ')}`);
				}
			}
			return chunk;
		}
	});
};
