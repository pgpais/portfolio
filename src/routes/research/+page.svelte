<script lang="ts">
	import { pageLabel } from '$lib/pages';
	import ExternalLink from '$lib/components/ExternalLink.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { authorList } from './research';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Seo
	page={pageLabel('/research/')}
	description={data.description}
	path="/research/"
	siteUrl={data.url}
	siteName={data.name}
	image={data.defaultImage}
	imageAlt={data.defaultImageAlt}
/>

<h1>Research</h1>

{#if data.intro}
	<p class="intro">{data.intro}</p>
{/if}

<ol class="publications">
	{#each data.publications as publication (publication.id)}
		<li id={publication.id}>
			<section aria-labelledby="{publication.id}-heading">
				<h2 id="{publication.id}-heading">{publication.title}</h2>
				<p class="meta">{publication.venue} · {publication.year}</p>
				{#if publication.award}
					<p class="award">{publication.award}</p>
				{/if}
				<p class="authors">
					{#each authorList(publication.authors, data.name) as author, index (index)}
						{#if index > 0}{', '}{/if}{#if author.isSite}<strong>{author.name}</strong
							>{:else}{author.name}{/if}
					{/each}
				</p>
				<p class="actions">
					<ExternalLink class="button" href={publication.doi}>DOI</ExternalLink>
					{#if publication.pdfUrl}
						<a class="button" href={publication.pdfUrl}>PDF</a>
					{/if}
					{#if publication.project}
						<a href="/work/{publication.project}/"
							>Related project<span class="visually-hidden">: {publication.projectTitle}</span> →</a
						>
					{/if}
				</p>
			</section>
		</li>
	{/each}
</ol>

<style>
	.intro {
		max-width: var(--project-prose-width);
		margin-bottom: var(--space-4);
	}
	.publications {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-4);
	}
	li {
		border-left: var(--project-accent-bar) solid var(--color-border);
		padding-left: var(--space-3);
	}
	h2 {
		font-size: var(--step-1);
		margin: 0 0 var(--space-1);
	}
	p {
		margin: 0 0 var(--space-2);
	}
	.meta {
		color: var(--color-text-muted);
	}
	.award {
		display: inline-block;
		font-size: var(--step--1);
		background: var(--color-accent);
		color: var(--color-on-accent);
		border-radius: var(--radius-card);
		padding: 0 var(--space-2);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
	}
	.actions :global(.button) {
		font-size: var(--step--1);
		color: var(--color-text);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		padding: var(--space-1) var(--space-2);
		text-decoration: none;
	}
</style>
