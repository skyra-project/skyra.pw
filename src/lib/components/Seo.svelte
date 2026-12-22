<script lang="ts">
	import { page } from '$app/state';
	import { SiteUrl } from '#lib/links.ts';

	const { title, description, image = '/icons/opengraph.png' }: { title: string; description: string; image?: string } = $props();

	const url = $derived(new URL(page.url.pathname, SiteUrl).href);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:site_name" content="Skyra Project" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={new URL(image, SiteUrl).href} />
	<meta name="twitter:card" content="summary" />
</svelte:head>
