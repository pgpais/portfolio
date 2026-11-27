<script lang="ts">
	import { workSkillHref } from '$lib/query';

	let {
		tags,
		linked = false,
		label = 'Skills'
	}: {
		tags: { id: string; label: string }[];
		/** Make each tag a link to `/work/?skill=<id>`. */
		linked?: boolean;
		label?: string;
	} = $props();
</script>

<ul class="tags" aria-label={label}>
	{#each tags as tag (tag.id)}
		<li>
			{#if linked}<a href={workSkillHref(tag.id)}>{tag.label}</a>{:else}{tag.label}{/if}
		</li>
	{/each}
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
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		padding: 0 var(--space-2);
	}
	a {
		color: inherit;
	}
</style>
