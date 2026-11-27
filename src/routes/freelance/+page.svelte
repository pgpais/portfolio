<script lang="ts">
	import { pageLabel } from '$lib/pages';
	import { workSkillHref } from '$lib/query';
	import Seo from '$lib/components/Seo.svelte';
	import { freelanceStatus, startingFromText } from './freelance';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Seo
	page={pageLabel('/freelance/')}
	description={data.description}
	path="/freelance/"
	siteUrl={data.url}
	siteName={data.name}
	image={data.defaultImage}
	imageAlt={data.defaultImageAlt}
/>

<h1>Freelance</h1>

<p class="intro">{data.intro}</p>
<p class="status">{freelanceStatus(data.availability)}</p>

<section aria-labelledby="services-heading">
	<h2 id="services-heading">Services</h2>
	<ul class="services">
		{#each data.services as service (service.id)}
			<li>
				<h3>{service.title}</h3>
				<p>{service.summary}</p>
				<ul class="proof">
					{#each service.projects as project (project.slug)}
						<li><a href="/work/{project.slug}/">{project.title}</a></li>
					{/each}
					{#each service.publications as publication (publication.id)}
						<li><a href="/research/#{publication.id}">{publication.title}</a></li>
					{/each}
				</ul>
				{#if service.skill}
					<p>
						<a href={workSkillHref(service.skill.id)}
							>See the Contributions<span class="visually-hidden">: {service.title}</span> →</a
						>
					</p>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<section aria-labelledby="engagements-heading">
	<h2 id="engagements-heading">Ways to work together</h2>
	<ul class="engagements">
		{#each data.engagements as engagement (engagement.title)}
			<li>
				<h3>{engagement.title}</h3>
				<p>{engagement.summary}</p>
			</li>
		{/each}
	</ul>

	<p class="starting">{startingFromText(data.startingFromText, data.startingFrom)}</p>
	<p>
		<a href="/contact/?reason=freelance">{data.contactLine}</a>
	</p>
</section>

{#if data.testimonials.length > 0}
	<section aria-labelledby="testimonials-heading">
		<h2 id="testimonials-heading">What people say</h2>
		<div class="testimonials">
			{#each data.testimonials as testimonial, index (index)}
				<figure>
					<blockquote><p>{testimonial.quote}</p></blockquote>
					<figcaption>
						{testimonial.author},
						{#if testimonial.project}
							<a href="/work/{testimonial.project}/">{testimonial.authorRole}</a>
						{:else}
							{testimonial.authorRole}
						{/if}
					</figcaption>
				</figure>
			{/each}
		</div>
	</section>
{/if}

<style>
	.intro {
		max-width: var(--project-prose-width);
		margin-bottom: var(--space-2);
	}
	.status {
		color: var(--color-text-muted);
		margin-bottom: var(--space-4);
	}
	h2 {
		margin-top: var(--space-5);
	}
	h3 {
		font-size: var(--step-1);
		margin: 0 0 var(--space-1);
	}
	p {
		margin: 0 0 var(--space-2);
	}
	.services,
	.engagements,
	.testimonials {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-4);
	}
	.services > li,
	.engagements > li,
	figure {
		border-left: var(--project-accent-bar) solid var(--color-border);
		padding-left: var(--space-3);
	}
	.proof {
		list-style: none;
		margin: 0 0 var(--space-2);
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-3);
	}
	.starting {
		margin-top: var(--space-4);
	}
	figure {
		margin: 0;
	}
	blockquote {
		margin: 0 0 var(--space-1);
	}
	figcaption {
		color: var(--color-text-muted);
	}
</style>
