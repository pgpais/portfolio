<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { PAGES } from '$lib/pages';
	import Seo from '$lib/components/Seo.svelte';
	import ProjectCard, { cardRows } from '$lib/components/ProjectCard.svelte';
	import JamList from '$lib/components/JamList.svelte';
	import ContributionList from '$lib/components/ContributionList.svelte';
	import { TYPE_LABELS } from '$lib/components/labels';
	import { filterWork, tagsInUse } from './filter';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// `?skill=` is read in an effect: prerendering has no search params, so the built HTML is unfiltered.
	let skillParam: string | null = $state(null);
	$effect(() => {
		skillParam = page.url.searchParams.get('skill');
	});

	const groups = $derived(tagsInUse(data.projects, data.jamEntries, data.skills));
	const activeTag = $derived(
		groups.flatMap((entry) => entry.tags).find((tag) => tag.id === skillParam)
	);
	const work = $derived(filterWork(data.projects, data.jamEntries, activeTag?.id));
	// Contributions only show under a Skill tag filter; without one cards hug their summaries.
	const rows = $derived(
		activeTag ? cardRows(work.projects.map((p) => p.contributions.length)) : cardRows([])
	);

	function choose(id: string) {
		goto(`?skill=${encodeURIComponent(id)}`, { keepFocus: true, noScroll: true });
	}
	let heading: HTMLHeadingElement | undefined = $state();

	// The Clear button disappears with the filter, so focus moves to the page heading.
	async function clear() {
		await goto(page.url.pathname, { keepFocus: true, noScroll: true });
		heading?.focus();
	}
</script>

<Seo
	page={PAGES.find((entry) => entry.path === '/work/')?.label}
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
	<ul class="grid" style:--card-rows={rows}>
		{#each work.projects as { project, contributions } (project.slug)}
			<li>
				<p class="type">{TYPE_LABELS[project.type]}</p>
				{#snippet matching()}
					<ContributionList
						{contributions}
						skillLabels={data.skillLabels}
						label="Matching Contributions"
					/>
				{/snippet}
				<ProjectCard
					{project}
					picture={project.picture}
					skillLabels={data.skillLabels}
					highlight={activeTag?.id}
					children={activeTag ? matching : undefined}
				/>
			</li>
		{/each}
	</ul>
</section>

{#if work.jamEntries.length > 0}
	<section class="jams" aria-labelledby="jams-heading">
		<h2 id="jams-heading">Game jams &amp; early work</h2>
		<JamList jamEntries={work.jamEntries} />
	</section>
{/if}

<style>
	h1 {
		margin-top: var(--space-5);
	}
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
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		padding: var(--space-1) var(--space-2);
		cursor: pointer;
		white-space: nowrap;
	}
	button[aria-pressed='true'] {
		background: var(--color-accent);
		color: var(--color-on-accent);
		border-color: var(--color-accent);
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
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--card-gap);
		grid-template-columns: repeat(auto-fill, minmax(min(var(--card-min-width), 100%), 1fr));
	}
	/* Each item's Kind label and card share rows across the grid row, so labels line up, cards in a
	   row share one height and the Nth Contributions line up. */
	.grid > li {
		display: grid;
		grid-row: span calc(var(--card-rows) + 1);
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	.type {
		margin: 0 0 var(--space-1);
		font-size: var(--step--1);
		color: var(--color-text-muted);
	}
	.jams {
		padding-block: var(--space-5);
	}
</style>
