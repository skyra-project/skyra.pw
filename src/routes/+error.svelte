<script lang="ts">
	import { page } from '$app/state';

	const title = $derived.by(() => {
		if (page.status !== 404) return 'Something went wrong';
		// Without a route, the error comes from SvelteKit instead of from a page:
		return (page.route.id && page.error?.message) || 'This page does not exist';
	});
	const description = $derived.by(() => {
		if (page.status === 404) return page.route.id ? null : 'It may have been moved or removed.';
		if (page.status === 500 || !page.error) return 'Please try again in a few minutes.';
		return `${page.error.message}.`;
	});
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="my-auto py-32 text-center">
	<p class="text-7xl font-bold text-primary">{page.status}</p>
	<h1 class="mt-4 text-3xl font-bold">{title}</h1>
	{#if description}<p class="mt-4">{description}</p>{/if}
	<a href="/" class="btn mt-8 btn-primary">Go to the home page</a>
</section>
