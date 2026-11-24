<script lang="ts">
	let { url, title }: { url: string; title: string } = $props();
</script>

<object data={url} type="application/pdf" {title}>
	<a href={url}>Open CV</a>
</object>
<p class="open"><a href={url}>Open CV</a></p>

<style>
	object {
		display: none;
		width: 100%;
		height: var(--cv-viewer-height);
	}
	.open {
		margin: 0;
	}
	/* From 40rem (the Header's breakpoint) the PDF is embedded, with its link inside as fallback; below, only the link. */
	@media (min-width: 40rem) {
		object {
			display: block;
		}
		.open {
			display: none;
		}
	}
</style>
