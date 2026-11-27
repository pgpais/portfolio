<script lang="ts">
	import { PAGES } from '$lib/pages';
	import Seo from '$lib/components/Seo.svelte';
	import { page } from '$app/state';
	import { tick } from 'svelte';
	import AvailabilityBanner from '$lib/components/AvailabilityBanner.svelte';
	import {
		formPayload,
		fromName,
		isCaptchaUnsolved,
		parseReason,
		REASONS,
		submitResult,
		SUBMIT_URL,
		type Reason
	} from './contact';
	import type { PageProps } from './$types';

	const SEND_LABEL = 'Send message';
	const SENDING_LABEL = 'Sending…';
	const CAPTCHA_MESSAGE = 'Please complete the captcha, then send again.';

	let { data }: PageProps = $props();

	// `?reason=` is read in an effect: prerendering has no search params, so the built HTML has none chosen.
	let reason: Reason | '' = $state('');
	$effect(() => {
		reason = parseReason(page.url.searchParams.get('reason'));
	});

	let progress: 'idle' | 'sending' | 'sent' | 'error' | 'captcha' = $state('idle');
	let sender = $state('');
	let status: HTMLDivElement | undefined = $state();

	async function showStatus() {
		await tick();
		status?.focus();
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (progress === 'sending') return;
		const form = event.currentTarget as HTMLFormElement;
		const fields: Record<string, string> = {};
		for (const [key, value] of new FormData(form)) {
			if (typeof value === 'string') fields[key] = value;
		}
		if (isCaptchaUnsolved(fields)) {
			progress = 'captcha';
			await showStatus();
			return;
		}
		sender = fields.name ?? '';
		progress = 'sending';
		let result: 'sent' | 'error';
		try {
			const response = await fetch(SUBMIT_URL, {
				method: 'POST',
				headers: { Accept: 'application/json' },
				body: new URLSearchParams(formPayload(fields, data.contact.formKey, fromName(data.url)))
			});
			result = submitResult(response.status, await response.json().catch(() => null));
		} catch {
			result = 'error';
		}
		progress = result;
		// An hCaptcha token works once, so a retry needs a fresh solve.
		if (result === 'error') (window as { hcaptcha?: { reset(): void } }).hcaptcha?.reset();
		await showStatus();
	}
</script>

<Seo
	page={PAGES.find((entry) => entry.path === '/contact/')?.label}
	description={data.description}
	path="/contact/"
	siteUrl={data.url}
	siteName={data.name}
	image={data.defaultImage}
	imageAlt={data.defaultImageAlt}
/>

<svelte:head>
	<script src="https://web3forms.com/client/script.js" async defer></script>
</svelte:head>

<h1>Contact</h1>

<AvailabilityBanner availability={data.availability} />

<div class="layout">
	<div class="main">
		<div class="status" role="status" tabindex="-1" bind:this={status}>
			{#if progress === 'sent'}
				<p>Thanks, {sender}. I'll get back to you within a few days.</p>
			{:else if progress === 'error'}
				<p>
					Something went wrong sending your message. Please email me at
					<a href="mailto:{data.email}">{data.email}</a> instead.
				</p>
			{:else if progress === 'captcha'}
				<p>{CAPTCHA_MESSAGE}</p>
			{/if}
		</div>

		{#if progress !== 'sent'}
			<form onsubmit={submit}>
				<div class="field">
					<label for="name">Name</label>
					<input id="name" name="name" type="text" autocomplete="name" required />
				</div>
				<div class="field">
					<label for="email">Email</label>
					<input id="email" name="email" type="email" autocomplete="email" required />
				</div>
				<div class="field">
					<label for="reason">Reason</label>
					<select id="reason" name="reason" bind:value={reason} required>
						<option value="">Choose a reason</option>
						{#each Object.entries(REASONS) as [value, label] (value)}
							<option {value}>{label}</option>
						{/each}
					</select>
				</div>
				{#if reason === 'freelance'}
					<div class="field">
						<label for="budget">Budget</label>
						<select id="budget" name="budget">
							<option value=""></option>
							{#each data.contact.budgets as budget (budget)}
								<option value={budget}>{budget}</option>
							{/each}
						</select>
					</div>
					<div class="field">
						<label for="timeline">Timeline</label>
						<select id="timeline" name="timeline">
							<option value=""></option>
							{#each data.contact.timelines as timeline (timeline)}
								<option value={timeline}>{timeline}</option>
							{/each}
						</select>
					</div>
				{/if}
				<div class="field">
					<label for="message">Message</label>
					<textarea id="message" name="message" rows="6" required></textarea>
				</div>
				<input
					class="visually-hidden"
					type="checkbox"
					name="botcheck"
					tabindex="-1"
					aria-hidden="true"
					autocomplete="off"
				/>
				<div class="h-captcha" data-captcha="true"></div>
				<button type="submit" disabled={progress === 'sending'}>
					{progress === 'sending' ? SENDING_LABEL : SEND_LABEL}
				</button>
				<noscript>
					<p>
						The form needs JavaScript. Email me at
						<a href="mailto:{data.email}">{data.email}</a> instead.
					</p>
				</noscript>
			</form>
		{/if}
	</div>

	<!-- After the form in the HTML so Tab reaches the form first; CSS shows it first on phones. -->
	<aside aria-label="Other ways to reach me">
		<ul>
			<li><a href="mailto:{data.email}">{data.email}</a></li>
			{#if data.linkedIn}
				<li><a href={data.linkedIn.url}>{data.linkedIn.label}</a></li>
			{/if}
			<li><a href="/freelance/">{data.freelanceLine}</a></li>
		</ul>
	</aside>
</div>

<style>
	h1 {
		margin-top: var(--space-5);
	}
	.layout {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		margin-top: var(--space-4);
		padding-bottom: var(--space-6);
	}
	aside {
		order: -1;
	}
	aside ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-2);
		overflow-wrap: anywhere;
	}
	.main {
		min-width: 0;
	}
	.status:empty {
		display: none;
	}
	.status {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		padding: var(--space-3) var(--card-padding);
		margin-bottom: var(--space-3);
	}
	.status p {
		margin: 0;
	}
	.status:focus-visible,
	input:focus-visible,
	select:focus-visible,
	textarea:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
	form {
		display: grid;
		gap: var(--space-3);
		max-width: var(--project-prose-width);
	}
	.field {
		display: grid;
		gap: var(--space-1);
	}
	input[type='text'],
	input[type='email'],
	select,
	textarea {
		font: inherit;
		color: var(--color-text);
		background: var(--color-surface-raised);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		padding: var(--space-1) var(--space-2);
		width: 100%;
		box-sizing: border-box;
	}
	textarea {
		resize: vertical;
	}
	button {
		justify-self: start;
		font: inherit;
		color: var(--color-on-accent);
		background: var(--color-accent);
		border: 1px solid var(--color-accent);
		border-radius: var(--radius-card);
		padding: var(--space-1) var(--space-3);
		cursor: pointer;
	}
	button:disabled {
		cursor: progress;
		opacity: 0.7;
	}
	.h-captcha {
		max-width: 100%;
		overflow-x: auto;
	}
	@media (min-width: 40rem) {
		.layout {
			flex-direction: row;
			align-items: flex-start;
		}
		.main {
			flex: 1;
		}
		aside {
			order: 0;
			flex: 0 0 16rem;
		}
	}
</style>
