/** The authors in order, each marked `isSite` when it equals the site name. */
export function authorList(
	authors: string[],
	siteName: string
): { name: string; isSite: boolean }[] {
	return authors.map((name) => ({ name, isSite: name === siteName }));
}
