<script module lang="ts">
	export type JamListEntry = {
		slug: string;
		title: string;
		pitch: string;
		period: { start: string };
		links: { label: string; url: string }[];
	};
</script>

<script lang="ts">
	let { jamEntries }: { jamEntries: JamListEntry[] } = $props();
</script>

<ul>
	{#each jamEntries as jam (jam.slug)}
		<li>
			<strong>{jam.title}</strong> · {jam.pitch} · {jam.period.start.slice(0, 4)}
			{#each jam.links as link (link.url)}
				· <a href={link.url} rel="noopener">{link.label}</a>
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
