import { EXTERNAL } from '../content/paths';

const MEDIA_TAGS = ['img', 'video', 'audio', 'source', 'track', 'picture', 'object'];
const URL_ATTRIBUTES = ['src', 'srcset', 'poster', 'data'];

/** Returns every external (http, https or protocol-relative) URL used as media in `html`. */
export function findExternalMedia(html: string): string[] {
	const found: string[] = [];
	const tagPattern = new RegExp(`<(?:${MEDIA_TAGS.join('|')})\\b[^>]*>`, 'gi');
	const attributePattern = new RegExp(
		`\\s(${URL_ATTRIBUTES.join('|')})\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
		'gi'
	);

	for (const [tag] of html.matchAll(tagPattern)) {
		for (const match of tag.matchAll(attributePattern)) {
			const name = match[1].toLowerCase();
			const value = (match[2] ?? match[3] ?? match[4] ?? '').trim();
			const urls =
				name === 'srcset' ? value.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]) : [value];
			for (const url of urls) {
				if (EXTERNAL.test(url)) found.push(url);
			}
		}
	}

	return found;
}
