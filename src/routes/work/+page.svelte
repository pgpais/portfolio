<script lang="ts">
	import { pageLabel } from '$lib/pages';
	import { readParam, setParam } from '$lib/query';
	import Seo from '$lib/components/Seo.svelte';
	import ProjectCardGrid from '$lib/components/ProjectCardGrid.svelte';
	import JamList from '$lib/components/JamList.svelte';
	import { TYPE_LABELS } from '$lib/components/labels';
	import { filterWork, tagsInUse } from './filter';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// `?skill=` is read in an effect: prerendering has no search params, so the built HTML is unfiltered.
	let skillParam: string | null = $state(null);
	$effect(() => {
		skillParam = readParam('skill');
	});

	const groups = $derived(tagsInUse(data.projects, data.jamEntries, data.skills));
	const activeTag = $derived(
		groups.flatMap((entry) => entry.tags).find((tag) => tag.id === skillParam)
	);
	const work = $derived(filterWork(data.projects, data.jamEntries, activeTag?.id));
	// A card carries only the Contributions that match the filter.
	const cards = $derived(
		work.projects.map(({ project, contributions }) => ({ ...project, contributions }))
	);

	function choose(id: string) {
		setParam('skill', id);
	}
	let heading: HTMLHeadingElement | undefined = $state();

	// The Clear button disappears with the filter, so focus moves to the page heading.
	async function clear() {
		await setParam('skill', null);
		heading?.focus();
	}
</script>

<Seo
	page={pageLabel('/work/')}
	description={data.description}
	path="/work/"
	siteUrl={data.url}
	siteName={data.name}
	image={data.defaultImage}
	imageAlt={data.defaultImageAlt}
/>

<h1 bind:this={heading} tabindex="-1">Work</h1>

<nav class="filter" aria-label="Filter by Skill tag">
	{#each groups as entry (entry.group)}
		<div class="group" role="group" aria-label={entry.group}>
			<span class="group-name">{entry.group}</span>
			{#each entry.tags as tag (tag.id)}
				<button
					type="button"
					aria-pressed={tag.id === activeTag?.id}
					onclick={() => choose(tag.id)}
				>
					{tag.label}
				</button>
			{/each}
		</div>
	{/each}
</nav>

<!-- Always present, so screen readers announce filter changes. -->
<p class="showing" role="status">
	{#if activeTag}
		Showing work with <strong>{activeTag.label}</strong> ·
		<button type="button" class="clear" onclick={clear}>Clear</button>
	{/if}
</p>

<section aria-labelledby="projects-heading">
	<h2 id="projects-heading" class="visually-hidden">Projects</h2>
	<!-- Contributions only show under a Skill tag filter; without one cards hug their summaries. -->
	<ProjectCardGrid
		{cards}
		highlight={activeTag?.id}
		showContributions={activeTag !== undefined}
		contributionsLabel="Matching Contributions"
		label={(card) => TYPE_LABELS[card.type]}
	/>
</section>

{#if work.jamEntries.length > 0}
	<section class="jams" aria-labelledby="jams-heading">
		<h2 id="jams-heading">Game jams &amp; early work</h2>
		<JamList jamEntries={work.jamEntries} />
	</section>
{/if}

<style>
	.filter {
		display: flex;
		gap: var(--space-4);
		overflow-x: auto;
		padding-block: var(--space-2);
		margin-bottom: var(--space-4);
	}
	.group {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		flex: none;
	}
	.group-name {
		font-size: var(--step--1);
		color: var(--color-text-muted);
	}
	button {
		font: inherit;
		font-size: var(--step--1);
		color: var(--color-text);
		background: transparent;
		border: var(--border-width) solid var(--color-border);
		border-radius: var(--radius);
		padding: var(--space-1) var(--space-2);
		cursor: pointer;
		white-space: nowrap;
	}
	button[aria-pressed='true'] {
		background: var(--color-link);
		color: var(--color-on-link);
		border-color: var(--color-link);
	}
	.clear {
		border: none;
		padding: 0;
		color: var(--color-link);
		text-decoration: underline;
		font-size: inherit;
	}
	.showing {
		margin: 0 0 var(--space-4);
	}
	.showing:not(:has(*)) {
		margin: 0;
	}
	.jams {
		padding-top: var(--space-5);
	}
</style>
