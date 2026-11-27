<script lang="ts">
	import AvailabilityBanner from '$lib/components/AvailabilityBanner.svelte';
	import ContributionList from '$lib/components/ContributionList.svelte';
	import ProjectCard, { cardRows } from '$lib/components/ProjectCard.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { jsonLdScript, personJsonLd } from './home';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const jsonLd = $derived(
		jsonLdScript(
			personJsonLd({
				name: data.name,
				url: data.url,
				links: data.links,
				home: { positioning: data.lines.positioning }
			})
		)
	);
	const rows = $derived(cardRows(data.projects.map((p) => p.contributions.length)));
</script>

<Seo
	description={data.description}
	path="/"
	siteUrl={data.url}
	siteName={data.name}
	image={data.defaultImage}
	imageAlt={data.defaultImageAlt}
/>

<svelte:head>
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<section class="intro">
	<!-- The name slide: see the comment in +layout.svelte. -->
	<h1>{data.name}</h1>
	<p class="positioning">{data.lines.positioning}</p>
	<p class="bio">{data.lines.bio}</p>
	<p class="line">{data.lines.engines}</p>
	<p class="line">{data.lines.research}</p>
</section>

<AvailabilityBanner availability={data.availability} />

<section class="featured" aria-labelledby="featured-heading">
	<h2 id="featured-heading" class="visually-hidden">Featured projects</h2>
	<ul class="grid" style:--card-rows={rows}>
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
	/* main gives the page its top and bottom space (+layout.svelte). */
	.intro {
		padding-bottom: var(--home-intro-padding);
	}
	h1 {
		font-size: var(--home-title-size);
		margin-bottom: var(--space-3);
		/* Sized to the text, like the Header link, so the name morphs without stretching. */
		width: fit-content;
		view-transition-name: site-name;
	}
	.positioning {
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
		padding-top: var(--space-5);
	}
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--card-gap);
		grid-template-columns: repeat(auto-fill, minmax(min(var(--card-min-width), 100%), 1fr));
	}
	/* Each item spans the card's rows (cover, summary, one per Contribution) as a subgrid, so cards in
	   a row share one height, separators line up and the Nth Contributions line up. */
	.grid > li {
		display: grid;
		grid-row: span var(--card-rows);
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	.all {
		margin: var(--space-4) 0 0;
	}
</style>
