<script module lang="ts">
	import type { Picture } from '@sveltejs/enhanced-img';
	import type { Link, Project } from '$lib/content/schemas';

	/** Skill tags shown on a card before the "+N". */
	export const TAG_LIMIT = 4;

	/** The Project fields a card shows, as plain data (a server load can return them). */
	export type CardProject = Pick<
		Project,
		'slug' | 'title' | 'pitch' | 'role' | 'period' | 'status' | 'accent' | 'skills' | 'links'
	> & { cover: { src: string; alt: string } };

	/** The link behind the status label: a released or in-development Project's first link, if it has one. */
	export function statusLink(project: Pick<CardProject, 'status' | 'links'>): Link | undefined {
		return project.status === 'discontinued' ? undefined : project.links[0];
	}

	/** Rows a card spans in a subgrid: 2 for the cover and summary, plus one per Contribution. */
	export function cardRows(counts: number[]): number {
		return 2 + Math.max(0, ...counts);
	}

	/** The first `limit` Skill tags with their labels, and how many are left over. */
	export function cardTags(
		skills: string[],
		labels: Record<string, string>,
		limit: number = TAG_LIMIT
	): { shown: { id: string; label: string }[]; extra: number } {
		const shown = skills.slice(0, limit).map((id) => ({ id, label: labels[id] ?? id }));
		return { shown, extra: skills.length - shown.length };
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { formatPeriod, STATUS_LABELS } from './labels';

	let {
		project,
		picture,
		skillLabels,
		highlight,
		children
	}: {
		project: CardProject;
		picture: Picture;
		skillLabels: Record<string, string>;
		/** Skill tag id to mark as the active filter (`/work?skill=`). */
		highlight?: string;
		/** Shown inside the card's frame below the link, e.g. the matching Contributions on a filtered `/work`. */
		children?: Snippet;
	} = $props();

	const tags = $derived(cardTags(project.skills, skillLabels));
	const link = $derived(statusLink(project));
	const statusText = $derived(`${STATUS_LABELS[project.status]}${link ? ' ↗' : ''}`);
</script>

<article
	class="card"
	style:--project-accent={project.accent}
	style:--cover-name="cover-{project.slug}"
	style:--status-chars={statusText.length}
>
	<a class="main" href="/work/{project.slug}/">
		<div class="cover">
			<enhanced:img src={picture} alt={project.cover.alt} loading="lazy" />
		</div>
		<div class="body">
			<div class="title">
				<h3>{project.title}</h3>
			</div>
			<p class="pitch">{project.pitch}</p>
			<p class="meta">
				{project.role} · {formatPeriod(project.period)}
			</p>
			<ul class="tags" aria-label="Skills">
				{#each tags.shown as tag (tag.id)}
					<li>
						{#if tag.id === highlight}<mark>{tag.label}</mark>{:else}{tag.label}{/if}
					</li>
				{/each}
				{#if tags.extra > 0}<li>+{tags.extra}</li>{/if}
			</ul>
		</div>
		{#if children}
			<div class="extra">{@render children()}</div>
		{/if}
	</a>
	{#if link}
		<a
			class="status"
			href={link.url}
			target="_blank"
			rel="noopener"
			aria-label="{STATUS_LABELS[project.status]}, open on {link.label}">{statusText}</a
		>
	{:else}
		<span class="status">{statusText}</span>
	{/if}
</article>

<style>
	.card {
		position: relative;
		/* Rows come from the page grid (--card-rows): cover, summary, then one per Contribution. Subgrid
		   rows size to the tallest card in the row, so no heights are reserved. */
		display: grid;
		grid-row: span var(--card-rows, 2);
		grid-template-rows: subgrid;
		/* One column no wider than the cell: content (nowrap meta, the status label) never widens it. */
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-top: var(--card-accent-width) solid var(--project-accent);
		border-radius: var(--radius-card);
		overflow: hidden;
		transition: background var(--duration-fade);
	}
	.main {
		display: grid;
		/* Column 1 too, or the status label (row 2, column 1) pushes the link into a new column. */
		grid-row: 1 / -1;
		grid-column: 1;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		color: var(--color-text);
		text-decoration: none;
	}
	/* The link's hit area covers the whole card, extra content included (it holds no links of its own). */
	.main::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.card:has(.main:hover) {
		background: var(--color-surface-raised);
	}
	/* Focus ring on the whole card, since the whole card is the link. */
	.main:focus-visible {
		outline: none;
	}
	.card:has(.main:focus-visible) {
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
		margin-inline: var(--card-padding);
		padding: var(--space-2) 0 var(--card-padding);
		border-top: 1px solid var(--color-border);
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
		padding: var(--card-padding);
	}
	/* The status label is laid over the card (it cannot sit inside the link), in the summary row on the
	   title's first line: inset by the body padding, with the h3's line height. The card is a subgrid,
	   so it cannot be a size container (containment turns subgrid off). The title reserves about the
	   label's width (1ch per character, roomy for the current labels) so the two never overlap. */
	.title {
		font-size: var(--step--1);
		padding-right: calc(var(--status-chars) * 1ch + var(--space-2));
	}
	.status {
		position: relative;
		z-index: 1;
		grid-row: 2;
		grid-column: 1;
		align-self: start;
		justify-self: end;
		margin: var(--card-padding) var(--card-padding) 0 0;
		white-space: nowrap;
		font-size: var(--step--1);
		line-height: calc(var(--step-2) * var(--line-height-heading));
		color: var(--color-text-muted);
		text-decoration: none;
	}
	/* A plain label lets clicks through to the card link under it. */
	span.status {
		pointer-events: none;
	}
	a.status:hover {
		text-decoration: underline;
	}
	h3,
	.pitch {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	h3 {
		font-size: var(--step-2);
		margin: 0 0 var(--space-1);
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
		font-size: var(--step--1);
		color: var(--color-text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.tags {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-2);
		font-size: var(--step--1);
		color: var(--color-text-muted);
	}
	.tags li {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		padding: 0 var(--space-2);
	}
	mark {
		background: transparent;
		color: var(--color-text);
		font-weight: 700;
	}
</style>
