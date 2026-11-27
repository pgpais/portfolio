<script module lang="ts">
	export type JamListEntry = {
		slug: string;
		title: string;
		pitch: string;
		period: { start: string; end: string };
		links: { label: string; url: string }[];
	};
</script>

<script lang="ts">
	import ExternalLink from './ExternalLink.svelte';
	import { formatPeriod } from './labels';

	let { jamEntries }: { jamEntries: JamListEntry[] } = $props();
</script>

<ul>
	{#each jamEntries as jam (jam.slug)}
		<li>
			<strong>{jam.title}</strong> · {jam.pitch} · {formatPeriod(jam.period)}
			{#each jam.links as link (link.url)}
				· <ExternalLink href={link.url}>{link.label}</ExternalLink>
			{/each}
		</li>
	{/each}
</ul>

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-2);
	}
</style>
