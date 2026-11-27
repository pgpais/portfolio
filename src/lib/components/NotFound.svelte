<script lang="ts">
	import { PAGES } from '$lib/pages';

	/** The pages the 404 page links to. */
	const LINKED = ['/', '/work/', '/contact/', '/freelance/'];
	const links = PAGES.filter((page) => LINKED.includes(page.path));
</script>

<svelte:head>
	<title>Page not found · Pedro Pais</title>
</svelte:head>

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
