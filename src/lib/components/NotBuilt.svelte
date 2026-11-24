<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<span class="disabled-link" aria-disabled="true" title="Not built yet">{@render children()}</span>
