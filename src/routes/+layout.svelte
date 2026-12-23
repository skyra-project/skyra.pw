<script lang="ts">
	import '../app.css';

	import { page } from '$app/state';
	import { getAppFromPath } from '#lib/apps.ts';
	import Footer from '#lib/components/Footer.svelte';
	import Navbar from '#lib/components/Navbar.svelte';

	const { data, children } = $props();

	const app = $derived(getAppFromPath(page.url.pathname));
</script>

<div class="layout flex min-h-screen flex-col" style:--color={app.color}>
	<Navbar {app} user={data.users[app.id]} hasDashboard={data.hasDashboard} />
	<main class="mx-4 flex grow flex-col items-center sm:mx-auto sm:w-5/6 lg:max-w-5xl xl:max-w-7xl">
		{@render children()}
	</main>
	<Footer />
</div>

<style>
	.layout {
		overflow-x: clip;
		background-image:
			linear-gradient(to top in oklch, var(--color-base-100) 0%, transparent 70%),
			radial-gradient(ellipse at 50% 0% in oklch, oklch(from var(--color) l c h / 0.2), transparent 80%);
		background-size: max(100%, 600px) 50rem;
		background-repeat: no-repeat;
	}
</style>
