<script module lang="ts">
	/** A root-relative path becomes an absolute URL on the site; an absolute URL is returned unchanged. */
	export function absoluteUrl(siteUrl: string, path: string): string {
		return /^https?:\/\//.test(path) ? path : `${siteUrl}${path}`;
	}

	/** The tab title: "{page} · {name}", or the name alone when there is no page (home). */
	export function pageTitle(name: string, page?: string): string {
		return page ? `${page} · ${name}` : name;
	}
</script>

<script lang="ts">
	let {
		page,
		description,
		path,
		siteUrl,
		siteName,
		image,
		imageAlt,
		type = 'website'
	}: {
		page?: string;
		description: string;
		path: string;
		siteUrl: string;
		siteName: string;
		image: string;
		imageAlt: string;
		type?: 'website' | 'article';
	} = $props();

	const title = $derived(pageTitle(siteName, page));
	const url = $derived(absoluteUrl(siteUrl, path));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:type" content={type} />
	<meta property="og:image" content={absoluteUrl(siteUrl, image)} />
	<meta property="og:image:alt" content={imageAlt} />
	<meta property="og:site_name" content={siteName} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
