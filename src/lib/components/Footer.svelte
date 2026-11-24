<script lang="ts">
	import type { Site } from '$lib/content/schemas';
	import NotBuilt from './NotBuilt.svelte';

	let { site }: { site: Site } = $props();

	/** Social links shown in the footer, in this order, each only when `site.links` has one with that label. */
	const SOCIAL_LABELS = ['LinkedIn', 'GitHub', 'itch.io'];
	const socials = $derived(
		SOCIAL_LABELS.flatMap((label) => site.links.filter((link) => link.label === label).slice(0, 1))
	);
</script>

<footer class="footer">
	<div class="container">
		<ul>
			<li><a href="mailto:{site.email}">{site.email}</a></li>
			{#each socials as link (link.label)}
				<li><a href={link.url}>{link.label}</a></li>
			{/each}
			<li><a href="/Pedro_Pais_CV.pdf" download>Download CV</a></li>
			<li><NotBuilt>Freelance</NotBuilt></li>
		</ul>
		<p class="legal">&copy; {site.name}. Code MIT, content all rights reserved.</p>
	</div>
</footer>

<style>
	.footer {
		margin-top: var(--space-6);
		border-top: 1px solid var(--color-border);
		padding-block: var(--space-4);
		font-size: var(--step--1);
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		list-style: none;
		margin: 0 0 var(--space-3);
		padding: 0;
	}
	.legal {
		margin: 0;
		color: var(--color-text-muted);
	}
</style>
