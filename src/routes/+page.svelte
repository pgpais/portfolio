<script lang="ts">
	import AvailabilityBanner from '$lib/components/AvailabilityBanner.svelte';
	import NotBuilt from '$lib/components/NotBuilt.svelte';
	import ContributionList from '$lib/components/ContributionList.svelte';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import type { PageData } from './$types';

	/** Set to true when the /work route exists (T5); until then "See all work" is NotBuilt so the build's link check passes. */
	const WORK_BUILT = true;

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Pedro Pais</title>
	<meta name="description" content={data.lines.positioning} />
</svelte:head>

<section class="intro">
	<h1>{data.lines.positioning}</h1>
	<p class="line">{data.lines.engines}</p>
	<p class="line">{data.lines.research}</p>
</section>

<AvailabilityBanner availability={data.availability} />

<section class="featured" aria-labelledby="featured-heading">
	<h2 id="featured-heading" class="visually-hidden">Featured projects</h2>
	<ul class="grid">
		{#each data.projects as project (project.slug)}
			<li>
				<ProjectCard {project} picture={project.picture} skillLabels={data.skillLabels}>
					<ContributionList contributions={project.contributions} skillLabels={data.skillLabels} />
				</ProjectCard>
			</li>
		{/each}
	</ul>
	<p class="all">
		{#if WORK_BUILT}
			<a href="/work/">See all work →</a>
		{:else}
			<NotBuilt>See all work →</NotBuilt>
		{/if}
	</p>
</section>

<style>
	.intro {
		padding-block: var(--home-intro-padding);
	}
	h1 {
		font-size: var(--home-title-size);
		margin-bottom: var(--space-3);
	}
	.line {
		margin: 0 0 var(--space-1);
		font-size: var(--step-1);
		color: var(--color-text-muted);
	}
	.featured {
		padding-block: var(--space-5);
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
	/* The card stretches to its cell, so cards in a row share one height. */
	.grid > li {
		display: grid;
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
	.all {
		margin: var(--space-4) 0 0;
	}
</style>
