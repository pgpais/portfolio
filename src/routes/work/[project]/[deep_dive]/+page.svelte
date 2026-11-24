<script lang="ts">
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import SkillTags from '$lib/components/SkillTags.svelte';
	import { formatDate } from '$lib/components/labels';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const project = $derived(data.project);
	const deepDive = $derived(data.deepDive);
	const Body = $derived(data.Body);
</script>

<Seo
	title="{deepDive.title} · {data.siteName}"
	description={deepDive.summary}
	path="/work/{project.slug}/{deepDive.slug}/"
	siteUrl={data.site.url}
	siteName={data.site.name}
	image={data.coverUrl}
	imageAlt={data.coverAlt}
	type="article"
/>

<article style:--project-accent={project.accent}>
	<Breadcrumb
		items={[
			{ label: 'Work', href: '/work/' },
			{ label: project.title, href: `/work/${project.slug}/` },
			{ label: deepDive.title }
		]}
	/>

	<header>
		<h1>{deepDive.title}</h1>
		<p class="summary">{deepDive.summary}</p>
		<p class="dates">
			<time datetime={deepDive.published}>{formatDate(deepDive.published)}</time>
			{#if deepDive.updated}
				· Updated <time datetime={deepDive.updated}>{formatDate(deepDive.updated)}</time>
			{/if}
		</p>
		<SkillTags tags={deepDive.skills} linked />
	</header>

	<div class="body">
		<Body />
	</div>

	<p class="back">
		{#if data.contributionIndex}
			<a href="/work/{project.slug}/#contribution-{data.contributionIndex}"
				>Back to the Contribution</a
			>
		{:else}
			<a href="/work/{project.slug}/">Back to {project.title}</a>
		{/if}
	</p>
</article>

<style>
	article {
		padding-block: var(--space-4) var(--space-6);
		max-width: var(--project-prose-width);
	}
	header {
		border-left: var(--project-accent-bar) solid var(--project-accent);
		padding-left: var(--space-3);
		margin-bottom: var(--space-5);
	}
	h1 {
		margin-bottom: var(--space-2);
	}
	.summary {
		font-size: var(--step-1);
		color: var(--color-text-muted);
		margin: 0 0 var(--space-2);
	}
	.dates {
		font-size: var(--step--1);
		color: var(--color-text-muted);
		margin: 0 0 var(--space-2);
	}
	.back {
		border-top: 1px solid var(--color-border);
		padding-top: var(--space-4);
		margin-top: var(--space-5);
	}
</style>
