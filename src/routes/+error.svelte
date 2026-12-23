<script lang="ts">
	import { page } from '$app/state';

	const description = $derived.by(() => {
		if (page.status === 404) return 'It may have been moved or removed.';
		if (page.status === 500 || !page.error) return 'Please try again in a few minutes.';
		return `${page.error.message}.`;
	});
</script>

<svelte:head>
	<title>{page.status === 404 ? 'Page not found' : 'Something went wrong'}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="my-auto py-32 text-center">
	<p class="text-7xl font-bold text-primary">{page.status}</p>
	<h1 class="mt-4 text-3xl font-bold">{page.status === 404 ? 'This page does not exist' : 'Something went wrong'}</h1>
	<p class="mt-4">{description}</p>
	<a href="/" class="btn mt-8 btn-primary">Go to the home page</a>
</section>
