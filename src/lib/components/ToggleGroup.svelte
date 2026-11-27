<script lang="ts">
	let {
		label,
		options,
		selected,
		onselect
	}: {
		/** The group's accessible name. */
		label: string;
		options: { value: string; label: string }[];
		/** The value of the pressed option, if any. */
		selected?: string;
		onselect: (value: string) => void;
	} = $props();
</script>

<div class="group" role="group" aria-label={label}>
	{#each options as option (option.value)}
		<button
			type="button"
			aria-pressed={option.value === selected}
			onclick={() => onselect(option.value)}
		>
			{option.label}
		</button>
	{/each}
</div>

<style>
	.group {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}
	button {
		font: inherit;
		font-size: var(--step--1);
		color: var(--color-text);
		background: transparent;
		border: var(--border-width) solid var(--color-border);
		border-radius: var(--radius);
		padding: var(--space-1) var(--space-2);
		cursor: pointer;
		white-space: nowrap;
	}
	button[aria-pressed='true'] {
		background: var(--color-link);
		color: var(--color-on-link);
		border-color: var(--color-link);
	}
</style>
