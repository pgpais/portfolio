<script module lang="ts">
	import type { Picture } from '@sveltejs/enhanced-img';
	import type { Link } from '$lib/content/schemas';
	import type { toCard } from '$lib/content/load';

	/** Skill tags shown on a card before the "+N". */
	export const TAG_LIMIT = 4;

	/** A Project as `toCard` returns it: plain data, with resolved Skill tags. */
	export type CardData = ReturnType<typeof toCard>;

	/** The Project fields a card shows. */
	export type CardProject = Omit<CardData, 'type' | 'contributions'>;

	/** The link behind the status label: a released or in-development Project's first link, if it has one. */
	export function statusLink(project: Pick<CardProject, 'status' | 'links'>): Link | undefined {
		return project.status === 'discontinued' ? undefined : project.links[0];
	}

	/** The first `limit` Skill tags, and how many are left over. */
	export function cardTags<T>(
		skills: T[],
		limit: number = TAG_LIMIT
	): { shown: T[]; extra: number } {
		const shown = skills.slice(0, limit);
		return { shown, extra: skills.length - shown.length };
	}
</script>

<script lang="ts">
	import CardContributions from './CardContributions.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import SkillTags from './SkillTags.svelte';
	import { formatPeriod, STATUS_LABELS } from './labels';

	let {
		project,
		picture,
		highlight,
		contributions,
		contributionsLabel,
		headingLevel = 3
	}: {
		project: CardProject;
		picture: Picture;
		/** Skill tag id to mark as the active filter (`/work?skill=`). */
		highlight?: string;
		/** Shown below the summary, outside the title link. */
		contributions?: CardData['contributions'];
		contributionsLabel?: string;
		/** Level of the title heading: 2 where the cards sit directly under the page's h1, else 3. */
		headingLevel?: 2 | 3 | 4;
	} = $props();

	const tags = $derived(cardTags(project.skills));
	const link = $derived(statusLink(project));
	const status = $derived(STATUS_LABELS[project.status]);
</script>

<article
	class="card"
	style:--project-accent={project.accent}
	style:--cover-name="cover-{project.slug}"
>
	<div class="cover">
		<enhanced:img src={picture} alt={project.cover.alt} loading="lazy" />
	</div>
	<div class="body">
		<div class="heading">
			<!-- The title link's ::after covers the whole card, so a click anywhere opens the Project. -->
			<svelte:element this={`h${headingLevel}`} class="title">
				<a class="title-link" href="/work/{project.slug}/">{project.title}</a>
			</svelte:element>
			<span class="status">
				{#if link}
					<ExternalLink href={link.url} label="{status}, open on {link.label}"
						>{status}</ExternalLink
					>
				{:else}
					{status}
				{/if}
			</span>
		</div>
		<p class="pitch">{project.pitch}</p>
		<p class="meta">
			{project.role} · {formatPeriod(project.period)}
		</p>
		<SkillTags tags={tags.shown} extra={tags.extra} {highlight} />
	</div>
	{#if contributions && contributions.length > 0}
		<div class="extra">
			<CardContributions {contributions} label={contributionsLabel} {highlight} />
		</div>
	{/if}
</article>

<style>
	.card {
		position: relative;
		/* Rows come from the card grid (--card-rows): cover, summary, then one per Contribution. Subgrid
		   rows size to the tallest card in the row, so no heights are reserved. */
		display: grid;
		grid-row: span var(--card-rows, 2);
		grid-template-rows: subgrid;
		/* One column no wider than the cell: content (nowrap meta, the status label) never widens it. */
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		background: var(--color-surface);
		border: var(--border-width) solid var(--color-border);
		border-top: var(--bar-width) solid var(--project-accent);
		border-radius: var(--radius);
		overflow: hidden;
		transition: background var(--duration-fade);
	}
	.title-link {
		color: var(--color-text);
		text-decoration: none;
	}
	/* The title link's hit area covers the whole card, Contributions included (they hold no links). */
	.title-link::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.card:has(.title-link:hover) {
		background: var(--color-surface-raised);
	}
	/* Focus ring on the whole card, since the whole card is the link. */
	.title-link:focus-visible {
		outline: none;
	}
	.card:has(.title-link:focus-visible) {
		outline: var(--focus-ring-width) solid var(--color-focus);
		outline-offset: var(--focus-ring-offset);
	}
	/* Rows 3 to the end, one per Contribution. The hairline is inset by the card padding. */
	.extra {
		grid-row: 3 / -1;
		display: grid;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		margin-inline: var(--panel-padding);
		padding: var(--space-2) 0 var(--panel-padding);
		border-top: var(--border-width) solid var(--color-border);
	}
	.cover {
		grid-row: 1;
		aspect-ratio: var(--card-cover-ratio);
		background: var(--color-surface-raised);
		view-transition-name: var(--cover-name);
	}
	.cover :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* The summary is row 2; its height is the tallest card's in the row. Longer text is clamped. */
	.body {
		grid-row: 2;
		padding: var(--panel-padding);
	}
	/* The title and the status label share a line; the label keeps its width and the title takes the rest. */
	.heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-2);
		margin: 0 0 var(--space-1);
	}
	.status {
		position: relative;
		z-index: 1;
		flex: none;
		white-space: nowrap;
		font-size: var(--step--1);
		color: var(--color-text-muted);
	}
	.status :global(a) {
		color: inherit;
		text-decoration: none;
	}
	.status :global(a:hover) {
		text-decoration: underline;
	}
	/* A plain label lets clicks through to the title link under it. */
	.status:not(:has(a)) {
		pointer-events: none;
	}
	.title,
	.pitch {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.title {
		flex: 1;
		min-width: 0;
		font-size: var(--step-2);
		margin: 0;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}
	.pitch {
		margin: 0 0 var(--space-1);
		-webkit-line-clamp: 3;
		line-clamp: 3;
	}
	.meta {
		margin: 0 0 var(--space-1);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
</style>
