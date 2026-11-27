<script lang="ts">
	import { PAGES } from '$lib/pages';
	import Seo from '$lib/components/Seo.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import AvailabilityBanner from '$lib/components/AvailabilityBanner.svelte';
	import CvViewer from '$lib/components/CvViewer.svelte';
	import JamList, { type JamListEntry } from '$lib/components/JamList.svelte';
	import { formatPeriod, TYPE_LABELS, CATEGORY_LABELS } from '$lib/components/labels';
	import { CV_PATH } from '$lib/pages';
	import { history, parseOrder, type HistoryOrder } from './history';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const ORDER_LABELS: Record<HistoryOrder, string> = {
		highlights: 'Highlights',
		chronological: 'Chronological'
	};

	// `?order=` is read in an effect: prerendering has no search params, so the built HTML is Highlights.
	let orderParam: string | null = $state(null);
	$effect(() => {
		orderParam = page.url.searchParams.get('order');
	});
	const order = $derived(parseOrder(orderParam));

	const groups = $derived(history(data.projects, data.timeline, order));

	function choose(next: HistoryOrder) {
		goto(next === 'chronological' ? '?order=chronological' : page.url.pathname, {
			keepFocus: true,
			noScroll: true
		});
	}
	const jamEntries: JamListEntry[] = $derived(data.jamEntries);
</script>

<Seo
	page={PAGES.find((entry) => entry.path === '/cv/')?.label}
	description={data.description}
	path="/cv/"
	siteUrl={data.url}
	siteName={data.name}
	image={data.defaultImage}
	imageAlt={data.defaultImageAlt}
/>

<h1>CV</h1>

<p class="bio">{data.bio}</p>

<p class="download">
	<a class="button" href={CV_PATH} download>Download CV (PDF)</a>
</p>

<AvailabilityBanner availability={data.availability} />
<p><a href="/contact/?reason=job">{data.hiringLine}</a></p>

<section aria-labelledby="history-heading">
	<h2 id="history-heading">History</h2>
	<div class="order" role="group" aria-label="History order">
		{#each Object.entries(ORDER_LABELS) as [value, label] (value)}
			<button
				type="button"
				aria-pressed={value === order}
				onclick={() => choose(value as HistoryOrder)}
			>
				{label}
			</button>
		{/each}
	</div>
	{#each groups as group (group.heading ?? 'all')}
		<!-- Rows sit one level below the group heading, or directly under "History" when there is none. -->
		{@const rowHeading = group.heading ? 'h4' : 'h3'}
		{#if group.heading}
			<h3>{group.heading}</h3>
		{/if}
		<ul class="rows">
			{#each group.items as item (item.type === 'project' ? `p-${item.slug}` : `t-${item.id}`)}
				<li class={item.type}>
					{#if item.type === 'project'}
						<svelte:element this={rowHeading} class="row-title"
							><a href="/work/{item.slug}/">{item.title}</a></svelte:element
						>
						<p class="meta">
							{item.role} · {formatPeriod(item.period)} · {TYPE_LABELS[item.projectType]}
						</p>
						<p>{item.pitch}</p>
					{:else}
						<svelte:element this={rowHeading} class="row-title">{item.title}</svelte:element>
						<p class="meta">
							{item.organisation} · {formatPeriod(item.period)} · {CATEGORY_LABELS[item.category]}
						</p>
						<p>{item.summary}</p>
					{/if}
				</li>
			{/each}
		</ul>
	{/each}
</section>

<section aria-labelledby="jams-heading">
	<h2 id="jams-heading">Game jams &amp; early work</h2>
	<JamList {jamEntries} />
</section>

<section aria-labelledby="publications-heading">
	<h2 id="publications-heading">Publications</h2>
	<ul class="publications">
		{#each data.publications as publication (publication.id)}
			<li>
				{publication.title} · {publication.venue} · {publication.year}{#if publication.award}
					· {publication.award}{/if}
			</li>
		{/each}
	</ul>
	<p><a href="/research/">PDFs and details on Research →</a></p>
</section>

<section class="viewer" aria-labelledby="viewer-heading">
	<h2 id="viewer-heading">Read the CV</h2>
	<CvViewer url={CV_PATH} title="CV of {data.name}" />
</section>

<style>
	h1 {
		margin-top: var(--space-5);
	}
	.bio {
		max-width: var(--project-prose-width);
	}
	.button {
		display: inline-block;
		color: var(--color-text);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		padding: var(--space-1) var(--space-2);
		text-decoration: none;
	}
	section {
		margin-top: var(--space-5);
	}
	h2 {
		margin-bottom: var(--space-3);
	}
	.order {
		display: flex;
		gap: var(--space-2);
		margin-bottom: var(--space-3);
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
	h3 {
		font-size: var(--step-1);
		margin: var(--space-4) 0 var(--space-2);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-3);
	}
	.rows li {
		border-left: var(--project-accent-bar) solid var(--color-border);
		padding-left: var(--space-3);
	}
	/* Projects carry the accent bar, Timeline entries the neutral one. */
	.rows li.project {
		border-left-color: var(--color-accent);
	}
	.row-title {
		font-size: var(--step-0);
		margin: 0 0 var(--space-1);
	}
	.rows p {
		margin: 0 0 var(--space-1);
	}
	.meta {
		font-size: var(--step--1);
		color: var(--color-text-muted);
	}
	.viewer {
		padding-bottom: var(--space-6);
	}
</style>
