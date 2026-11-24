<script lang="ts">
	let { items }: { items: { label: string; href?: string }[] } = $props();
</script>

<nav aria-label="Breadcrumb">
	<ol>
		{#each items as item, index (item.label)}
			{#if index === items.length - 1}
				<li aria-current="page">{item.label}</li>
			{:else}
				<li><a href={item.href}>{item.label}</a></li>
			{/if}
		{/each}
	</ol>
</nav>

<style>
	nav {
		font-size: var(--step--1);
		margin-bottom: var(--space-3);
	}
	ol {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li:not(:last-child)::after {
		content: '›';
		margin-left: var(--space-2);
		color: var(--color-text-muted);
	}
</style>
