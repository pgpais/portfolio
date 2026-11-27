<script lang="ts">
	import { page } from '$app/state';
	import { PAGES } from '$lib/pages';
	import Seo from './Seo.svelte';

	let {
		siteName,
		siteUrl,
		image,
		imageAlt
	}: { siteName: string; siteUrl: string; image: string; imageAlt: string } = $props();

	/** The pages the 404 page links to. */
	const LINKED = ['/', '/work/', '/contact/', '/freelance/'];
	const links = PAGES.filter((page) => LINKED.includes(page.path));
</script>

<Seo
	page="Not found"
	description="This page does not exist."
	path={page.url.pathname}
	{siteUrl}
	{siteName}
	{image}
	{imageAlt}
/>

<section>
	<h1>Page not found</h1>
	<p>This page moved in the redesign.</p>
	<ul>
		{#each links as link (link.path)}
			<li><a href={link.path}>{link.label}</a></li>
		{/each}
	</ul>
</section>

<style>
	section {
		padding-block: var(--space-6);
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		list-style: none;
		margin: 0;
		padding: 0;
	}
</style>
