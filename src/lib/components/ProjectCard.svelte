<script module lang="ts">
	import type { Picture } from '@sveltejs/enhanced-img';
	import type { Project } from '$lib/content/schemas';

	/** Set to true when the project pages exist (T6); until then the card is an article, not a link, so the build's link check passes. */
	export const PROJECT_PAGES_BUILT = false;

	/** Skill tags shown on a card before the "+N". */
	export const TAG_LIMIT = 4;

	/** The Project fields a card shows, as plain data (a server load can return them). */
	export type CardProject = Pick<
		Project,
		'slug' | 'title' | 'pitch' | 'role' | 'period' | 'status' | 'accent' | 'skills'
	> & { cover: { src: string; alt: string } };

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
		linked = PROJECT_PAGES_BUILT,
		children
	}: {
		project: CardProject;
		picture: Picture;
		skillLabels: Record<string, string>;
		/** Skill tag id to mark as the active filter (`/work?skill=`). */
		highlight?: string;
		linked?: boolean;
		/** Shown inside the card's frame below the link, e.g. the matching Contributions on a filtered `/work`. */
		children?: Snippet;
	} = $props();

	const tags = $derived(cardTags(project.skills, skillLabels));
</script>

<article
	class="card"
	style:--project-accent={project.accent}
	style:--cover-name="cover-{project.slug}"
>
	<svelte:element
		this={linked ? 'a' : 'div'}
		class="main"
		href={linked ? `/work/${project.slug}/` : undefined}
	>
		<div class="cover">
			<enhanced:img src={picture} alt={project.cover.alt} loading="lazy" />
		</div>
		<div class="body">
			<h3>{project.title}</h3>
			<p class="pitch">{project.pitch}</p>
			<p class="meta">
				{project.role} · {formatPeriod(project.period)} · {STATUS_LABELS[project.status]}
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
	</svelte:element>
	{#if children}
		<div class="extra">{@render children()}</div>
	{/if}
</article>

<style>
	.card {
		display: flex;
		flex-direction: column;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-top: var(--card-accent-width) solid var(--project-accent);
		border-radius: var(--radius-card);
		overflow: hidden;
	}
	.main {
		display: block;
		color: var(--color-text);
		text-decoration: none;
		transition: background var(--duration-fade);
	}
	/* Without extra content the link fills the card, so cards in a row share one height. */
	.main:last-child {
		flex: 1;
	}
	a.main:hover {
		background: var(--color-surface-raised);
	}
	.extra {
		flex: 1;
		padding: var(--card-padding);
		border-top: 1px solid var(--color-border);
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
	.body {
		padding: var(--card-padding);
	}
	h3 {
		font-size: var(--step-2);
		margin-bottom: var(--space-2);
	}
	.pitch {
		margin: 0 0 var(--space-2);
	}
	.meta {
		margin: 0 0 var(--space-2);
		font-size: var(--step--1);
		color: var(--color-text-muted);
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
