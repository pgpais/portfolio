<script lang="ts">
	import { workSkillHref } from '$lib/query';

	let {
		tags,
		linked = false,
		highlight,
		extra = 0,
		label = 'Skills'
	}: {
		tags: { id: string; label: string }[];
		/** Make each tag a link to `/work/?skill=<id>`. */
		linked?: boolean;
		/** Skill tag id to mark as the active filter (`/work?skill=`). */
		highlight?: string;
		/** How many more tags are not shown, drawn as a final "+N". */
		extra?: number;
		label?: string;
	} = $props();
</script>

<ul class="tags" aria-label={label}>
	{#each tags as tag (tag.id)}
		<li>
			{#if linked}<a href={workSkillHref(tag.id)}>{tag.label}</a>
			{:else if tag.id === highlight}<mark>{tag.label}</mark>
			{:else}{tag.label}{/if}
		</li>
	{/each}
	{#if extra > 0}<li>+{extra}</li>{/if}
</ul>

<style>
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
	li {
		border: var(--border-width) solid var(--color-border);
		border-radius: var(--radius);
		padding: 0 var(--space-2);
	}
	a {
		color: inherit;
	}
	mark {
		background: transparent;
		color: var(--color-text);
		font-weight: 700;
	}
</style>
