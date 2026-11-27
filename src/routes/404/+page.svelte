<script lang="ts">
	import NotFound from '$lib/components/NotFound.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<!-- Prerendered to build/404.html, which GitHub Pages serves for unknown URLs. -->
<NotFound
	siteName={data.name}
	siteUrl={data.url}
	image={data.defaultImage}
	imageAlt={data.defaultImageAlt}
/>
