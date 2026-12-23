<script lang="ts">
	import type { App } from '#lib/apps.ts';
	import type { Snippet } from 'svelte';

	const { app, title, children }: { app: App; title: [string, string]; children: Snippet } = $props();
</script>

<section class="mt-28 flex flex-col items-center text-center">
	<h1 class="title pb-4 text-4xl leading-tight font-bold md:text-5xl md:leading-tight" style:--color={app.color}>
		{title[0]}<br />{title[1]}
	</h1>
	<p class="max-w-120">
		{@render children()}
		<span class="font-bold underline underline-offset-2">100% for free</span>!
	</p>
</section>

<div class="join mt-16">
	<a class="btn join-item sm:w-56" href={app.invite} rel="external"><span class="icon-[ph--plus-circle-fill] size-5"></span> Add App</a>
	<a class="btn join-item sm:w-56" href="#explore"><span class="icon-[ph--magnifying-glass-fill] size-5"></span> Explore</a>
</div>

<h2 id="explore" class="mt-48 text-5xl font-bold">Explore</h2>

<style>
	.title {
		background: linear-gradient(to bottom in oklch, var(--color-base-content) 40%, var(--color) 100%);
		background-clip: text;
		color: transparent;
	}
</style>
