<script module lang="ts">
	/** Text read out after every external link. */
	export const NEW_TAB_NOTE = '(opens in new tab)';

	/** The anchor attributes every external link carries. */
	export function externalLinkAttributes(): { target: '_blank'; rel: 'noopener' } {
		return { target: '_blank', rel: 'noopener' };
	}

	/** The accessible name when `label` replaces the visible text; it keeps the new-tab note. */
	export function externalLinkName(label: string | undefined): string | undefined {
		return label ? `${label} ${NEW_TAB_NOTE}` : undefined;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		href,
		children,
		class: className,
		label
	}: {
		href: string;
		children: Snippet;
		class?: string;
		/** An accessible name for when the visible text is not enough. */
		label?: string;
	} = $props();

	const attributes = externalLinkAttributes();
</script>

<a {href} class={className} aria-label={externalLinkName(label)} {...attributes}
	>{@render children()}<span class="marker" aria-hidden="true">↗</span><span
		class="visually-hidden"
	>
		{' ' + NEW_TAB_NOTE}</span
	></a
>

<style>
	.marker {
		margin-left: 0.25em;
	}
</style>
