<script lang="ts">
	import { page } from '$app/state';
	import NotFound from '$lib/components/NotFound.svelte';

	const notFound = $derived(page.status === 404);
</script>

<!-- NotFound sets its own title -->
<svelte:head>
	{#if !notFound}<title>Error · Pedro Pais</title>{/if}
</svelte:head>

{#if notFound}
	<NotFound />
{:else}
	<section>
		<h1>{page.status}</h1>
		<p>{page.error?.message}</p>
	</section>
{/if}

<style>
	section {
		padding-block: var(--space-6);
	}
</style>
