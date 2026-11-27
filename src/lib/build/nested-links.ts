/**
 * Returns the `href` of every link that sits inside another link in `html` (an `<a>` opened before the
 * previous one closed). Browsers cannot represent this, and a screen reader reads the inner link as
 * part of the outer one's name.
 */
export function findNestedLinks(html: string): string[] {
	const found: string[] = [];
	let depth = 0;
	// Script and style text is data, not markup: a string in it may hold "<a".
	const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
	for (const [tag] of markup.matchAll(/<\/?a(?=[\s>/])[^>]*>/gi)) {
		if (tag.startsWith('</')) {
			depth = Math.max(0, depth - 1);
			continue;
		}
		if (depth > 0) {
			const href = /\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(tag);
			found.push(href ? (href[1] ?? href[2] ?? href[3]) : '(no href)');
		}
		depth += 1;
	}
	return found;
}
