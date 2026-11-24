<script module lang="ts">
	/** The Header shows the name on every page except home, where the intro's h1 holds it (Decision 0022). */
	export function showsName(pathname: string): boolean {
		return pathname !== '/';
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';

	let { name }: { name: string } = $props();

	const hasName = $derived(showsName(page.url.pathname));
	const isWork = $derived(page.url.pathname.startsWith('/work'));
	const isResearch = $derived(page.url.pathname.startsWith('/research'));

	const isCv = $derived(page.url.pathname.startsWith('/cv'));
	const isContact = $derived(page.url.pathname.startsWith('/contact'));

	let theme = $state<'dark' | 'light'>('dark');

	onMount(() => {
		theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
	});

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.theme = theme;
		try {
			localStorage.theme = theme;
		} catch {
			// Storage can be blocked; the choice then lasts for this visit only.
		}
	}
</script>

<header class="header">
	<div class="container row">
		{#if hasName}
			<a class="name" href="/">{name}</a>
		{/if}
		<nav aria-label="Main">
			<ul>
				<li>
					<a href="/work/" aria-current={isWork ? 'page' : undefined}>Work</a>
				</li>
				<li>
					<a href="/research/" aria-current={isResearch ? 'page' : undefined}>Research</a>
				</li>
				<li>
					<a href="/cv/" aria-current={isCv ? 'page' : undefined}>CV</a>
				</li>
				<li>
					<a href="/contact/" aria-current={isContact ? 'page' : undefined}>Contact</a>
				</li>
			</ul>
		</nav>
		<button type="button" class="theme" onclick={toggleTheme}>
			{theme === 'dark' ? 'Light theme' : 'Dark theme'}
		</button>
	</div>
</header>

<style>
	.header {
		border-bottom: 1px solid var(--color-border);
		padding-block: var(--space-3);
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}
	.name {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: var(--step-1);
		color: var(--color-text);
		text-decoration: none;
		white-space: nowrap;
		view-transition-name: site-name;
	}
	nav {
		flex: 1;
		min-width: 0;
	}
	ul {
		display: flex;
		flex-wrap: nowrap;
		gap: var(--space-3);
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: var(--step--1);
	}
	li {
		white-space: nowrap;
	}
	[aria-current='page'] {
		font-weight: 700;
	}
	.theme {
		margin-left: auto;
		padding: var(--space-1) var(--space-2);
		background: transparent;
		color: var(--color-text);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		font: inherit;
		font-size: var(--step--1);
		cursor: pointer;
	}
	@media (max-width: 40rem) {
		.row {
			flex-wrap: wrap;
		}
		nav {
			order: 3;
			flex-basis: 100%;
		}
	}
</style>
