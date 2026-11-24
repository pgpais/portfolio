<script lang="ts">
	import NotBuilt from './NotBuilt.svelte';
</script>

<svelte:head>
	<title>Page not found · Pedro Pais</title>
</svelte:head>

<section>
	<h1>Page not found</h1>
	<p>This page moved in the redesign.</p>
	<ul>
		<li><a href="/">Home</a></li>
		<li><a href="/work/">Work</a></li>
		<li><NotBuilt>Contact</NotBuilt></li>
		<li><a href="/freelance/">Freelance</a></li>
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
