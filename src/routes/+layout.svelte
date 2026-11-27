<script lang="ts">
	import '$lib/styles/tokens.css';
	import { onNavigate } from '$app/navigation';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let { children, data } = $props();

	// The name slide contract (Decision 0023 point 8). Three parts work together:
	// - `data-navigated`, set on <html> below at the first client-side navigation, ends the home
	//   first-load animation (home's `name-in`) for the rest of the visit.
	// - The view-transition name `site-name` is on the Header's name link and on home's h1, so the
	//   browser slides the name between them. Only one of the two exists on a page (Header.svelte).
	// - `--duration-slide` (tokens.css) times that slide; `--duration-fade` times the page cross-fade.
	// All motion is off under `prefers-reduced-motion`. Without View Transitions the name just moves.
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
<Header name={data.name} />
<main id="main" class="container">
	{@render children()}
</main>
<Footer name={data.name} email={data.email} links={data.links} />

<style>
	/* The one place for page spacing: every page gets the same gap under the Header and above the
	   Footer. Pages set only the space between their own parts. */
	main {
		padding-block: var(--space-5) var(--space-6);
	}
	/* The page title sits on main's padding; the browser's default h1 margin would add to it. */
	main > :global(h1) {
		margin-top: 0;
	}
	:global(::view-transition-group(site-name)) {
		animation-duration: var(--duration-slide);
	}
	:global(::view-transition-old(root)),
	:global(::view-transition-new(root)) {
		animation-duration: var(--duration-fade);
	}
</style>
