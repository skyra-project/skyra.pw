<script lang="ts">
	import { apps, type App } from '#lib/apps.ts';

	const { app }: { app: App } = $props();

	const others = $derived(Object.values(apps).filter((entry) => entry.id !== app.id));
</script>

<section class="w-full">
	<div class="text-center">
		<h2 class="mt-32 text-5xl font-bold">Other Apps</h2>
		<p class="mt-6">You want a feature that {app.name} doesn't have? We got you covered!</p>
	</div>

	<div class="mt-8 grid gap-4 xl:grid-cols-2">
		{#each others as entry (entry.id)}
			<article class="grid overflow-hidden rounded-xl bg-base-200 shadow-xl md:grid-cols-[16rem_1fr]">
				<img src={entry.avatar} width="512" height="512" alt="" loading="lazy" class="h-56 w-full object-cover object-[0_20%] md:h-full" />
				<div class="flex flex-col p-4">
					<h3 class="flex flex-wrap items-center gap-2 text-xl font-semibold">
						{entry.name}
						{#each entry.purposes as purpose (purpose)}
							<span class="badge badge-neutral">{purpose}</span>
						{/each}
					</h3>
					<p class="mt-4 grow">{entry.description}</p>
					<div class="join mt-4 flex justify-end">
						<a class="btn join-item btn-neutral" href={entry.path} aria-label="Explore {entry.name}">
							<span class="icon-[ph--magnifying-glass-fill] size-5"></span> Explore
						</a>
						<a class="btn join-item btn-neutral" href={entry.invite} rel="external" aria-label="Add {entry.name}">
							<span class="icon-[ph--plus-circle-fill] size-5"></span> Add App
						</a>
					</div>
				</div>
			</article>
		{/each}
	</div>
</section>
