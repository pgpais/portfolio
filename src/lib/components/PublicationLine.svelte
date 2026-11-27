<script lang="ts">
	let {
		title,
		venue,
		year,
		award,
		href
	}: {
		title: string;
		venue: string;
		year: string;
		/** Shown after the year, outside the link. */
		award?: string;
		/** Makes title, venue and year one link. */
		href?: string;
	} = $props();
</script>

{#if href}<a {href}>{title} · {venue} · {year}</a>{:else}{title} · {venue} · {year}{/if}{#if award}
	· {award}{/if}
