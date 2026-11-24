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
		gap: var(--space-3);
	}
	.contributions > li::marker {
		color: var(--project-accent);
	}
	/* Exactly 3 lines per Contribution: shorter text keeps the room, longer text ends in an ellipsis. */
	p {
		margin: 0 0 var(--space-1);
		min-height: 3lh;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		overflow: hidden;
	}
</style>
