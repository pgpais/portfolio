<script lang="ts">
	import SkillTags from './SkillTags.svelte';

	let {
		contributions,
		skillLabels,
		label = 'Contributions'
	}: {
		contributions: { text: string; skills: string[] }[];
		skillLabels: Record<string, string>;
		label?: string;
	} = $props();
</script>

<!-- Bulleted, in the Project's accent colour (set by ProjectCard), so Contributions read apart from the pitch. -->
<ul class="contributions" aria-label={label}>
	{#each contributions as contribution, index (index)}
		<li>
			<p>{contribution.text}</p>
			<SkillTags
				label="Contribution skills"
				tags={contribution.skills.map((id) => ({ id, label: skillLabels[id] ?? id }))}
			/>
		</li>
	{/each}
</ul>

<style>
	.contributions {
		list-style: disc;
		margin: 0;
		padding: 0 0 0 var(--space-4);
		display: grid;
		align-content: start;
		gap: var(--space-2);
	}
	/* Every Contribution is as tall as its longest form (3 lines of text, one row of tags), with any
	   spare room after the tags, so Contributions line up across cards. */
	.contributions > li {
		min-height: calc(
			3 * var(--step-0) * var(--line-height) + var(--space-1) + var(--step--1) *
				var(--line-height) + 2px
		);
	}
	.contributions > li::marker {
		color: var(--project-accent);
	}
	/* At most 3 lines per Contribution; longer text ends in an ellipsis. */
	p {
		margin: 0 0 var(--space-1);
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		overflow: hidden;
	}
</style>
