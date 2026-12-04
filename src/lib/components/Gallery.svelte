<script lang="ts">
	import type { MediaItem } from '$lib/content/media';

	type ImageItem = Extract<MediaItem, { kind: 'image' }>;

	let { items }: { items: MediaItem[] } = $props();

	let dialog: HTMLDialogElement | undefined = $state();
	let closeButton: HTMLButtonElement | undefined = $state();
	let open: ImageItem | undefined = $state();
	let opener: HTMLElement | undefined;

	function show(item: ImageItem, event: Event) {
		opener = event.currentTarget as HTMLElement;
		open = item;
		dialog?.showModal();
		// Focus inside the dialog, so Esc reaches it in every browser.
		closeButton?.focus();
	}
	function close() {
		dialog?.close();
	}
	function closed() {
		open = undefined;
		opener?.focus();
	}
	function keydown(event: KeyboardEvent) {
		// Fallback for browsers that don't close a modal dialog on Esc themselves.
		if (event.key === 'Escape' && dialog?.open) {
			event.preventDefault();
			close();
		}
	}

	// Listen on the dialog itself: some browsers (iOS Safari) never bubble a click on a
	// non-interactive element up to Svelte's delegated handler.
	$effect(() => {
		const element = dialog;
		if (!element) return;
		const backdropClick = (event: MouseEvent) => {
			if (event.target === element) close();
		};
		element.addEventListener('click', backdropClick);
		return () => element.removeEventListener('click', backdropClick);
	});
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

{#if items.length}
	<!-- Esc (native, with a keydown fallback), a backdrop click and the Close button all close it -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<dialog bind:this={dialog} onclose={closed} onkeydown={keydown} aria-label={open?.alt ?? 'Image'}>
		{#if open}
			<enhanced:img src={open.picture} alt={open.alt} />
		{/if}
		<button type="button" class="close" bind:this={closeButton} onclick={close}>Close</button>
	</dialog>
{/if}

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
		border: var(--border-width) solid var(--color-border);
		border-radius: var(--radius);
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
		cursor: pointer; /* the backdrop closes it; content resets the cursor below */
		max-width: min(var(--viewer-max-width), var(--max-width));
		max-height: var(--viewer-max-height);
		padding: var(--space-3);
		border: var(--border-width) solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface-raised);
		color: var(--color-text);
	}
	dialog > :global(*) {
		cursor: auto;
	}
	dialog :global(img) {
		display: block;
		/* enhanced:img sets width/height attributes; with both auto the max-* limits scale it
		   without breaking its aspect ratio */
		width: auto;
		height: auto;
		max-width: 100%;
		max-height: calc(var(--viewer-max-height) - var(--viewer-caption-room));
		margin-inline: auto;
	}
	.close {
		display: block;
		margin: var(--space-3) auto 0;
		padding: var(--space-2) var(--space-3);
		background: var(--color-surface);
		color: var(--color-text);
		border: var(--border-width) solid var(--color-border);
		border-radius: var(--radius);
		font: inherit;
		cursor: pointer;
	}
</style>
