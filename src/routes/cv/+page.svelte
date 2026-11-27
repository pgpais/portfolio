<script lang="ts">
	import { CV_PATH, pageLabel } from '$lib/pages';
	import Seo from '$lib/components/Seo.svelte';
	import { readParam, setParam } from '$lib/query';
	import AvailabilityBanner from '$lib/components/AvailabilityBanner.svelte';
	import CvViewer from '$lib/components/CvViewer.svelte';
	import LeftBarEntry from '$lib/components/LeftBarEntry.svelte';
	import PublicationLine from '$lib/components/PublicationLine.svelte';
	import ToggleGroup from '$lib/components/ToggleGroup.svelte';
	import JamList, { type JamListEntry } from '$lib/components/JamList.svelte';
	import { formatPeriod, TYPE_LABELS, CATEGORY_LABELS } from '$lib/components/labels';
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
		orderParam = readParam('order');
	});
	const order = $derived(parseOrder(orderParam));

	const groups = $derived(history(data.projects, data.timeline, order));

	const orderOptions = Object.entries(ORDER_LABELS).map(([value, label]) => ({ value, label }));

	function choose(next: string) {
		setParam('order', next === 'chronological' ? next : null);
	}
	const jamEntries: JamListEntry[] = $derived(data.jamEntries);
</script>

<Seo
	page={pageLabel('/cv/')}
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
	<a class="button-outline" href={CV_PATH} download>Download CV (PDF)</a>
</p>

<AvailabilityBanner availability={data.availability} />
<p><a href="/contact/?reason=job">{data.hiringLine}</a></p>

<section aria-labelledby="history-heading">
	<h2 id="history-heading">History</h2>
	<div class="order">
		<ToggleGroup label="History order" options={orderOptions} selected={order} onselect={choose} />
	</div>
	{#each groups as group (group.heading ?? 'all')}
		<!-- Rows sit one level below the group heading, or directly under "History" when there is none. -->
		{@const rowHeading = group.heading ? 'h4' : 'h3'}
		{#if group.heading}
			<h3>{group.heading}</h3>
		{/if}
		<ul class="rows">
			{#each group.items as item (item.type === 'project' ? `p-${item.slug}` : `t-${item.id}`)}
				<li>
					<!-- Projects carry the accent bar, Timeline entries the neutral one. -->
					<LeftBarEntry accent={item.type === 'project' ? 'var(--color-link)' : undefined}>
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
					</LeftBarEntry>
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
				<PublicationLine
					title={publication.title}
					venue={publication.venue}
					year={publication.year}
					award={publication.award}
				/>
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
	.bio {
		max-width: var(--prose-width);
	}
	section {
		margin-top: var(--space-5);
	}
	h2 {
		margin-bottom: var(--space-3);
	}
	.order {
		margin-bottom: var(--space-3);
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
	.row-title {
		font-size: var(--step-0);
		margin: 0 0 var(--space-1);
	}
	.rows p {
		margin: 0 0 var(--space-1);
	}
</style>
