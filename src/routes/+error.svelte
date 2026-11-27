<script lang="ts">
	import { page } from '$app/state';
	import NotFound from '$lib/components/NotFound.svelte';
	import Seo from '$lib/components/Seo.svelte';

	// The layout's data is still there when a page errors.
	const shell = $derived(
		page.data as { name: string; url: string; defaultImage: string; defaultImageAlt: string }
	);
	const notFound = $derived(page.status === 404);
</script>

{#if notFound}
	<NotFound
		siteName={shell.name}
		siteUrl={shell.url}
		image={shell.defaultImage}
		imageAlt={shell.defaultImageAlt}
	/>
{:else}
	<Seo
		page="Error"
		description={page.error?.message ?? String(page.status)}
		path={page.url.pathname}
		siteUrl={shell.url}
		siteName={shell.name}
		image={shell.defaultImage}
		imageAlt={shell.defaultImageAlt}
	/>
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
