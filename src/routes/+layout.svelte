<script lang="ts">
	import '$lib/styles/tokens.css';
	import { onNavigate } from '$app/navigation';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let { children, data } = $props();

	// Cross-fade between pages where the browser supports view transitions; otherwise a plain navigation.
	onNavigate((navigation) => {
		// Ends the home first-load animation for the rest of the visit.
		document.documentElement.dataset.navigated = '';
		if (!document.startViewTransition) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<a class="skip-link" href="#main">Skip to content</a>
<Header name={data.site.name} />
<main id="main" class="container">
	{@render children()}
</main>
<Footer site={data.site} />

<style>
	:global(::view-transition-group(site-name)) {
		animation-duration: var(--duration-slide);
	}
	:global(::view-transition-old(root)),
	:global(::view-transition-new(root)) {
		animation-duration: var(--duration-fade);
	}
</style>
