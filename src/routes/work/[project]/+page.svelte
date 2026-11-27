<script lang="ts">
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import Gallery from '$lib/components/Gallery.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import SkillTags from '$lib/components/SkillTags.svelte';
	import { formatPeriod, TYPE_LABELS, STATUS_LABELS } from '$lib/components/labels';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const project = $derived(data.project);
	const Body = $derived(data.Body);

	const facts = $derived([
		project.role,
		`Team of ${project.teamSize}`,
		formatPeriod(project.period),
		STATUS_LABELS[project.status],
		TYPE_LABELS[project.type]
	]);
</script>

<Seo
	title="{project.title} · {data.siteName}"
	description={project.pitch}
	path="/work/{project.slug}/"
	siteUrl={data.site.url}
	siteName={data.site.name}
	image={data.picture.img.src}
	imageAlt={project.cover.alt}
/>

<article style:--project-accent={project.accent}>
	<Breadcrumb items={[{ label: 'Work', href: '/work/' }, { label: project.title }]} />

	<div class="hero" style:--cover-name="cover-{project.slug}">
		<enhanced:img src={data.picture} alt={project.cover.alt} />
	</div>

	<header class="intro">
		<h1>{project.title}</h1>
		<p class="pitch">{project.pitch}</p>
		{#if project.outcome}
			<p class="pitch outcome">{project.outcome}</p>
		{/if}
	</header>

	<ul class="facts" aria-label="Facts">
		{#each facts as fact (fact)}
			<li>{fact}</li>
		{/each}
	</ul>

	{#if project.links.length}
		<ul class="links" aria-label="Links">
			{#each project.links as link (link.url)}
				<li><a href={link.url} rel="noopener" target="_blank">{link.label}</a></li>
			{/each}
		</ul>
	{/if}

	<section aria-labelledby="contributions">
		<h2 id="contributions">Contributions</h2>
		<ul class="contributions">
			{#each project.contributions as contribution, index (index)}
				<li id="contribution-{index + 1}">
					<p>{contribution.text}</p>
					<SkillTags tags={contribution.skills} linked />
					{#if contribution.deepDive}
						<p class="deep-dive">
							<a href="/work/{project.slug}/{contribution.deepDive}/">Read the deep dive →</a>
						</p>
					{/if}
				</li>
			{/each}
		</ul>
	</section>

	<section class="description" aria-labelledby="description">
		<h2 id="description">About the project</h2>
		<Body />
	</section>

	{#if data.mediaItems.length}
		<section aria-labelledby="gallery">
			<h2 id="gallery">Media</h2>
			<Gallery items={data.mediaItems} />
		</section>
	{/if}

	{#if data.research.length}
		<section aria-labelledby="research">
			<h2 id="research">Related research</h2>
			<ul class="research">
				{#each data.research as publication (publication.id)}
					<li>
						<a href="/research/#{publication.id}"
							>{publication.title} · {publication.venue} · {publication.year}</a
						>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<nav class="pager" aria-label="Projects">
		<a href="/work/{data.previous.slug}/" rel="prev"><span>Previous</span>{data.previous.title}</a>
		<a href="/work/{data.next.slug}/" rel="next"><span>Next</span>{data.next.title}</a>
	</nav>
</article>

<style>
	article {
		padding-block: var(--space-4) var(--space-6);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.hero {
		aspect-ratio: var(--hero-ratio);
		border-radius: var(--radius-card);
		border-bottom: var(--project-accent-bar) solid var(--project-accent);
		overflow: hidden;
		background: var(--color-surface);
		view-transition-name: var(--cover-name);
	}
	.hero :global(img) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.intro {
		margin-block: var(--space-4) var(--space-3);
	}
	.intro h1 {
		margin-bottom: var(--space-2);
	}
	.pitch {
		font-size: var(--step-1);
		color: var(--color-text-muted);
		margin: 0;
	}
	.outcome {
		margin-top: var(--space-2);
	}
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--facts-gap);
		margin-bottom: var(--space-3);
		font-size: var(--step--1);
	}
	.facts li:not(:last-child)::after {
		content: '·';
		margin-left: var(--facts-gap);
		color: var(--color-text-muted);
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		margin-bottom: var(--space-5);
	}
	section {
		margin-bottom: var(--space-5);
	}
	.contributions {
		display: grid;
		gap: var(--space-3);
	}
	.contributions > li {
		border-left: var(--project-accent-bar) solid var(--project-accent);
		padding-left: var(--space-3);
	}
	.contributions p {
		margin: 0 0 var(--space-2);
	}
	.description {
		max-width: var(--project-prose-width);
	}
	.research {
		display: grid;
		gap: var(--space-2);
	}
	.pager {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		border-top: 1px solid var(--color-border);
		padding-top: var(--space-4);
	}
	.pager a {
		display: flex;
		flex-direction: column;
		font-family: var(--font-display);
		font-size: var(--step-1);
	}
	.pager a:last-child {
		text-align: right;
	}
	.pager span {
		font-family: var(--font-body);
		font-size: var(--step--1);
		color: var(--color-text-muted);
	}
</style>
