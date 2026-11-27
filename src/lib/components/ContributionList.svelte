<script lang="ts">
	import SkillTags from './SkillTags.svelte';

	let {
		slug,
		contributions
	}: {
		/** The Project's slug, for the Deep dive links. */
		slug: string;
		contributions: { text: string; skills: { id: string; label: string }[]; deepDive?: string }[];
	} = $props();
</script>

<!-- The ids are the targets of the Deep dive pages' back links (`#contribution-N`). -->
<ul class="contributions">
	{#each contributions as contribution, index (index)}
		<li id="contribution-{index + 1}">
			<p>{contribution.text}</p>
			<SkillTags tags={contribution.skills} linked />
			{#if contribution.deepDive}
				<p class="deep-dive">
					<a href="/work/{slug}/{contribution.deepDive}/">Read the deep dive →</a>
				</p>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.contributions {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-3);
	}
	.contributions > li {
		border-left: var(--project-accent-bar) solid var(--project-accent);
		padding-left: var(--space-3);
	}
	.contributions p {
		margin: 0 0 var(--space-2);
	}
</style>
