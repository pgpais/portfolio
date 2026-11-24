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
		display: flex;
		flex-direction: column;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-top: var(--card-accent-width) solid var(--project-accent);
		border-radius: var(--radius-card);
		overflow: hidden;
		container-type: inline-size;
		transition: background var(--duration-fade);
	}
	.main {
		display: block;
		color: var(--color-text);
		text-decoration: none;
	}
	/* The link's hit area covers the whole card, extra content included (it holds no links of its own). */
	.main::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* Without extra content the link fills the card, so cards in a row share one height. */
	.main:last-child {
		flex: 1;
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
	.extra {
		flex: 1;
		padding: 0 var(--card-padding) var(--card-padding);
	}
	/* Hairline inside the padding, so the summary and the extra content read as one card body. */
	.extra::before {
		content: '';
		display: block;
		height: 1px;
		margin-bottom: var(--space-2);
		background: var(--color-border);
	}
	.cover {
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
	/* The summary has one height on every card, so the separator and Contributions line up across
	   cards: room for its longest form (2-line title, 3-line pitch, 1-line meta, 2 rows of tags),
	   with any spare room after the tags. Longer text is clamped with an ellipsis. */
	.body {
		padding: var(--card-padding);
		min-height: calc(
			2 * var(--step-2) * var(--line-height-heading) + 3 * var(--step-0) * var(--line-height) +
				var(--step--1) * var(--line-height) + 2 * (var(--step--1) * var(--line-height) + 2px) +
				var(--space-1) + 3 * var(--space-1) + 2 * var(--card-padding)
		);
	}
	/* The status label is laid over the card (it cannot sit inside the link), on the title's first line:
	   below the cover (`--card-cover-ratio` of the card width) and the body padding, with the h3's line
	   height. Change those three together. The title reserves about the label's width (1ch per
	   character, roomy for the current labels) so the two never overlap. */
	.title {
		font-size: var(--step--1);
		padding-right: calc(var(--status-chars) * 1ch + var(--space-2));
	}
	.status {
		position: absolute;
		z-index: 1;
		top: calc(100cqw / (var(--card-cover-ratio)) + var(--card-padding));
		right: var(--card-padding);
		flex: none;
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
		margin-bottom: var(--space-1);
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
