<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		children,
		accent,
		id
	}: {
		children: Snippet;
		/** The bar's colour, any CSS colour; the border colour when left out. */
		accent?: string;
		id?: string;
	} = $props();
</script>

<div class="entry" {id} style:border-left-color={accent}>
	{@render children()}
</div>

<style>
	.entry {
		border-left: var(--bar-width) solid var(--color-border);
		padding-left: var(--space-3);
	}
</style>
