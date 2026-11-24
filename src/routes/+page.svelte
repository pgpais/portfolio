<script lang="ts">
	import AvailabilityBanner from '$lib/components/AvailabilityBanner.svelte';
	import ContributionList from '$lib/components/ContributionList.svelte';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { jsonLdScript, personJsonLd } from './home';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const jsonLd = $derived(jsonLdScript(personJsonLd(data.site)));
</script>

<Seo
	title="Pedro Pais"
	description={data.lines.positioning}
	path="/"
	siteUrl={data.site.url}
	siteName={data.site.name}
	image={data.defaultImage}
	imageAlt={data.defaultImageAlt}
/>

<svelte:head>
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<section class="intro">
	<h1>{data.site.name}</h1>
	<p class="tagline">{data.lines.positioning}</p>
	<p class="bio">{data.lines.bio}</p>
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
		<a href="/work/">See all work →</a>
	</p>
</section>

<style>
	.intro {
		padding-block: var(--home-intro-padding);
	}
	h1 {
		font-size: var(--home-title-size);
		margin-bottom: var(--space-3);
		/* Sized to the text, like the Header link, so the name morphs without stretching. */
		width: fit-content;
		view-transition-name: site-name;
	}
	.tagline {
		margin: 0 0 var(--space-3);
		font-size: var(--home-tagline-size);
	}
	.bio {
		margin: 0 0 var(--space-3);
		font-size: var(--step-1);
	}
	/* First load only: the layout sets data-navigated on the first client-side navigation. */
	:global(html:not([data-navigated])) h1 {
		animation: name-in var(--duration-slide) ease-out;
	}
	@keyframes name-in {
		from {
			opacity: 0;
			transform: translateY(var(--home-slide-distance));
		}
	}
	.line {
		margin: 0 0 var(--space-1);
		font-size: var(--step-1);
		color: var(--color-text-muted);
	}
	.featured {
		padding-block: var(--space-5);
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
