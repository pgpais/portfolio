<script lang="ts">
	import type { Site } from '$lib/content/schemas';
	import ExternalLink from './ExternalLink.svelte';
	import { CV_PATH, PAGES } from '$lib/pages';

	let { name, email, links }: Pick<Site, 'name' | 'email' | 'links'> = $props();

	/** Social links shown in the footer, in this order, each only when `links` has one with that label. */
	const SOCIAL_LABELS = ['LinkedIn', 'GitHub', 'itch.io'];
	const socials = $derived(
		SOCIAL_LABELS.flatMap((label) => links.filter((link) => link.label === label).slice(0, 1))
	);

	const freelance = PAGES.find((page) => page.path === '/freelance/')!;
</script>

<footer class="footer">
	<div class="container">
		<ul>
			<li><a href="mailto:{email}">{email}</a></li>
			{#each socials as link (link.label)}
				<li><ExternalLink href={link.url}>{link.label}</ExternalLink></li>
			{/each}
			<li><a href={CV_PATH} download>Download CV</a></li>
			<li><a href={freelance.path}>{freelance.label}</a></li>
		</ul>
		<p class="legal">&copy; {name}. Code MIT, content all rights reserved.</p>
	</div>
</footer>

<style>
	.footer {
		margin-top: var(--space-6);
		border-top: var(--border-width) solid var(--color-border);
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
