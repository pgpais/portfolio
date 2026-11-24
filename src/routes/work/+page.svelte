<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import SkillTags from '$lib/components/SkillTags.svelte';
	import { formatPeriod, KIND_LABELS } from '$lib/components/labels';
	import { filterWork, tagsInUse } from './filter';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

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

	function choose(id: string) {
		goto(`?skill=${encodeURIComponent(id)}`, { keepFocus: true, noScroll: true });
	}
	function clear() {
		goto(page.url.pathname, { keepFocus: true, noScroll: true });
	}
</script>

<svelte:head>
	<title>Work · Pedro Pais</title>
	<meta name="description" content={data.description} />
</svelte:head>

<h1>Work</h1>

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

{#if activeTag}
	<p class="showing">
		Showing work with <strong>{activeTag.label}</strong> ·
		<button type="button" class="clear" onclick={clear}>Clear</button>
	</p>
{/if}

<section aria-labelledby="projects-heading">
	<h2 id="projects-heading" class="visually-hidden">Projects</h2>
	<ul class="grid">
		{#each work.projects as { project, contributions } (project.slug)}
			<li>
				<p class="kind">{KIND_LABELS[project.kind]}</p>
				{#snippet matching()}
					<ul class="contributions" aria-label="Matching Contributions">
						{#each contributions as contribution (contribution.text)}
							<li>
								<p>{contribution.text}</p>
								<SkillTags
									label="Contribution skills"
									tags={contribution.skills.map((id) => ({
										id,
										label: data.skillLabels[id] ?? id
									}))}
								/>
							</li>
						{/each}
					</ul>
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
		<ul>
			{#each work.jamEntries as jam (jam.slug)}
				<li>
					<strong>{jam.title}</strong> · {jam.pitch} · {jam.period.start.slice(0, 4)}
					{#each jam.links as link (link.url)}
						· <a href={link.url} rel="noopener">{link.label}</a>
					{/each}
				</li>
			{/each}
		</ul>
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
	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--card-gap);
		grid-template-columns: 1fr;
	}
	/* Each item's kind label and card share rows across the grid row, so labels line up and cards
	   in a row share one height. */
	.grid > li {
		display: grid;
		grid-row: span 2;
		grid-template-rows: subgrid;
		row-gap: 0;
	}
	@media (min-width: 40rem) {
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	@media (min-width: 64rem) {
		.grid {
			grid-template-columns: repeat(3, 1fr);
		}
	}
	.kind {
		margin: 0 0 var(--space-1);
		font-size: var(--step--1);
		color: var(--color-text-muted);
	}
	/* Bulleted, in the Project's accent colour, so Contributions read apart from the pitch above. */
	.contributions {
		list-style: disc;
		margin: 0;
		padding: 0 0 0 var(--space-4);
		display: grid;
		align-content: start;
		gap: var(--space-3);
	}
	.contributions > li::marker {
		color: var(--project-accent);
	}
	.contributions p {
		margin: 0 0 var(--space-1);
	}
	.jams {
		padding-block: var(--space-5);
	}
	.jams ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-2);
	}
</style>
