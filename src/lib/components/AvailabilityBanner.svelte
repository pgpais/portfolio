<script module lang="ts">
	import type { Availability } from '$lib/content/schemas';
	import { formatMonth } from './labels';

	/** Clause templates (Decisions 0011, 0013). The wording is built from the setting, not per state. */
	export function permanentClause(availability: Availability): string | undefined {
		if (availability.jobs !== 'open') return undefined;
		const clause = availability.relocation
			? 'Open to permanent roles (on-site, remote or relocation).'
			: 'Open to permanent roles.';
		return availability.availableFrom
			? `${clause} Available from ${formatMonth(availability.availableFrom)}.`
			: clause;
	}

	export function freelanceClause(availability: Availability): string | undefined {
		if (availability.freelance === 'booked') return undefined;
		return availability.jobs === 'open'
			? 'Also taking select freelance projects'
			: 'Taking select freelance projects';
	}
</script>

<script lang="ts">
	import NotBuilt from './NotBuilt.svelte';

	let { availability }: { availability: Availability } = $props();
	const permanent = $derived(permanentClause(availability));
	const freelance = $derived(freelanceClause(availability));
</script>

{#if permanent || freelance}
	<aside class="banner" aria-label="Availability">
		<p>
			{#if permanent}<span>{permanent}</span>{/if}
			{#if freelance}
				<!-- Will link to /contact?reason=freelance (Decision 0013) once Contact is built (M7) -->
				<NotBuilt>{freelance} →</NotBuilt>
			{/if}
		</p>
	</aside>
{/if}

<style>
	.banner {
		background: var(--color-surface-raised);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		padding: var(--space-3) var(--card-padding);
	}
	p {
		margin: 0;
		font-size: var(--step-0);
	}
</style>
