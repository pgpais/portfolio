<script module lang="ts">
	/**
	 * Rows a card spans in the grid's subgrid: 2 for the cover and summary, plus one per Contribution
	 * (the largest count among the cards), plus one when a label sits above each card.
	 */
	export function cardRows(counts: number[], hasLabel: boolean = false): number {
		return 2 + Math.max(0, ...counts) + (hasLabel ? 1 : 0);
	}
</script>

<script lang="ts">
	import type { Picture } from '@sveltejs/enhanced-img';
	import ProjectCard, { type CardData } from './ProjectCard.svelte';

	let {
		cards,
		highlight,
		showContributions = false,
		contributionsLabel,
		label,
		headingLevel = 3
	}: {
		/** Cards as `toCard` returns them, with their cover Picture. Each shows its own `contributions`. */
		cards: (CardData & { picture: Picture })[];
		/** Skill tag id to mark as the active filter (`/work?skill=`). */
		highlight?: string;
		/** Show each card's Contributions below its summary. */
		showContributions?: boolean;
		contributionsLabel?: string;
		/** A line above each card, e.g. its Type. */
		label?: (card: CardData) => string;
		/** Level of each card's title heading. */
		headingLevel?: 2 | 3 | 4;
	} = $props();

	const counts = $derived(showContributions ? cards.map((card) => card.contributions.length) : []);
	const cardRowCount = $derived(cardRows(counts));
	const itemRowCount = $derived(cardRows(counts, label !== undefined));
</script>

<ul class="grid" style:--card-rows={cardRowCount} style:--item-rows={itemRowCount}>
	{#each cards as card (card.slug)}
		<li>
			{#if label}<p class="label">{label(card)}</p>{/if}
			<ProjectCard
				project={card}
				picture={card.picture}
				{highlight}
				contributions={showContributions ? card.contributions : undefined}
				{contributionsLabel}
				{headingLevel}
			/>
		</li>
	{/each}
</ul>

<style>
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--card-gap);
		grid-template-columns: repeat(auto-fill, minmax(min(var(--card-min-width), 100%), 1fr));
	}
	/* Each item spans the card's rows (the label if any, cover, summary, one per Contribution) as a
	   subgrid, so cards in a row share one height, labels and separators line up and the Nth
	   Contributions line up. */
	.grid > li {
		display: grid;
		grid-row: span var(--item-rows);
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	.label {
		margin: 0 0 var(--space-1);
		font-size: var(--step--1);
		color: var(--color-text-muted);
	}
</style>
