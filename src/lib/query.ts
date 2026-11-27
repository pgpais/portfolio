import { goto } from '$app/navigation';
import { page } from '$app/state';

/** The value of a query parameter, or `null`. Call it inside `$effect`: prerendered pages have no query at build time. */
export function readParam(name: string): string | null {
	return page.url.searchParams.get(name);
}

/**
 * Sets a query parameter, or clears it with `null`, as a history entry that keeps focus and scroll.
 * Resolves when the navigation is done. The parameter replaces any others.
 */
export function setParam(name: string, value: string | null): Promise<void> {
	const href = value === null ? page.url.pathname : `?${name}=${encodeURIComponent(value)}`;
	return goto(href, { keepFocus: true, noScroll: true });
}

/** The link to `/work/` filtered by a Skill tag. */
export function workSkillHref(id: string): string {
	return `/work/?skill=${encodeURIComponent(id)}`;
}
