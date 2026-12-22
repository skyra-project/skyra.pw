<script lang="ts">
	import { page } from '$app/state';
	import GuildIcon from '#lib/components/dashboard/GuildIcon.svelte';
	import { pages } from '#lib/dashboard/pages.ts';

	const { data, children } = $props();

	const current = $derived(pages.find((entry) => entry.id === page.params.page));
	let menu = $state<HTMLDetailsElement>();
</script>

{#snippet links()}
	{#each pages as entry (entry.id)}
		<li class={[entry.id.startsWith('automod-') && 'ml-4']}>
			<a
				href="/servers/{data.guild.id}/{entry.id}"
				class={[entry === current && 'menu-active']}
				aria-current={entry === current ? 'page' : undefined}
				onclick={() => menu && (menu.open = false)}
			>
				<span class={['size-5', entry.icon]}></span>
				{entry.title}
			</a>
		</li>
	{/each}
{/snippet}

<div class="mt-8 w-full gap-8 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
	<div>
		<div class="flex items-center gap-3">
			<GuildIcon guild={data.guild} />
			<div class="min-w-0">
				<p class="truncate text-lg font-bold">{data.guild.name}</p>
				<a href="/servers" class="link text-sm link-hover">Change server</a>
			</div>
		</div>
		<nav class="mt-6 max-lg:hidden" aria-label="Settings">
			<ul class="menu w-full p-0">{@render links()}</ul>
		</nav>
		<details bind:this={menu} class="collapse-arrow collapse mt-6 bg-base-200 lg:hidden">
			<summary class="collapse-title font-semibold">{current?.title ?? 'Settings'}</summary>
			<nav class="collapse-content" aria-label="Settings"><ul class="menu w-full p-0">{@render links()}</ul></nav>
		</details>
	</div>
	<div class="min-w-0 max-lg:mt-8">{@render children()}</div>
</div>
