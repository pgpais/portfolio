<script lang="ts">
	import type { MediaItem } from '$lib/content/media';

	type ImageItem = Extract<MediaItem, { kind: 'image' }>;

	let { items }: { items: MediaItem[] } = $props();

	let dialog: HTMLDialogElement | undefined = $state();
	let open: ImageItem | undefined = $state();
	let opener: HTMLElement | undefined;

	function show(item: ImageItem, event: Event) {
		opener = event.currentTarget as HTMLElement;
		open = item;
		dialog?.showModal();
	}
	function close() {
		dialog?.close();
	}
	function closed() {
		open = undefined;
		opener?.focus();
	}
	function backdropClick(event: MouseEvent) {
		if (event.target === dialog) close();
	}
</script>

{#if items.length}
	<ul class="gallery">
		{#each items as item, index (index)}
			<li>
				{#if item.kind === 'image'}
					<button
						type="button"
						class="thumb"
						aria-label="Open larger: {item.alt}"
						onclick={(event) => show(item, event)}
					>
						<enhanced:img src={item.picture} alt="" loading="lazy" />
					</button>
				{:else}
					<video class="thumb" controls muted playsinline preload="metadata" aria-label={item.alt}>
						<source src={item.url} />
					</video>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<!-- Esc closes natively; the backdrop click and the Close button are the pointer routes -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={dialog}
	onclose={closed}
	onclick={backdropClick}
	aria-label={open?.alt ?? 'Image'}
>
	{#if open}
		<enhanced:img src={open.picture} alt={open.alt} />
	{/if}
	<button type="button" class="close" onclick={close}>Close</button>
</dialog>

<style>
	.gallery {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(var(--gallery-thumb-size), 1fr));
		gap: var(--space-3);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.thumb {
		display: block;
		width: 100%;
		aspect-ratio: var(--card-cover-ratio);
		padding: 0;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		background: var(--color-surface);
		overflow: hidden;
		cursor: zoom-in;
	}
	video.thumb {
		cursor: auto;
		object-fit: cover;
	}
	.thumb :global(img) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	dialog {
		max-width: min(90vw, var(--max-width));
		max-height: 90vh;
		padding: var(--space-3);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		background: var(--color-surface-raised);
		color: var(--color-text);
	}
	dialog :global(img) {
		display: block;
		max-width: 100%;
		max-height: calc(90vh - 6rem);
		margin-inline: auto;
	}
	.close {
		display: block;
		margin: var(--space-3) auto 0;
		padding: var(--space-2) var(--space-3);
		background: var(--color-surface);
		color: var(--color-text);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-card);
		font: inherit;
		cursor: pointer;
	}
</style>
