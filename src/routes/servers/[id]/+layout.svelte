<script lang="ts">
	import { page } from '$app/state';
	import GuildIcon from '#lib/components/dashboard/GuildIcon.svelte';
	import { setDashboard } from '#lib/dashboard/context.ts';
	import { pages } from '#lib/dashboard/pages.ts';
	import type { Settings } from '#lib/dashboard/types.ts';
	import { findMissingDuration } from '#lib/dashboard/values.ts';

	const { data, children } = $props();

	const current = $derived(pages.find((entry) => entry.id === page.params.page));
	let menu = $state<HTMLDetailsElement>();

	// Saving answers with the page's new settings, which go over the ones this server was loaded with:
	let saved = $state.raw<{ loaded: Settings; settings: Settings }>();
	const settings = $derived(saved?.loaded === data.settings ? saved.settings : data.settings);
	setDashboard({
		get settings() {
			return settings;
		},
		update(guildId, next) {
			if (guildId === data.guild.id) saved = { loaded: data.settings, settings: { ...settings, ...next } };
		}
	});

	const incomplete = $derived(new Set(pages.filter((entry) => findMissingDuration(entry, settings))));
</script>

{#snippet mark(text: string)}
	<span class="badge px-1 badge-sm badge-warning" title={text}>
		<span class="icon-[ph--warning-bold]"></span><span class="sr-only">{text}</span>
	</span>
{/snippet}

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
				{#if incomplete.has(entry)}{@render mark('Needs a duration')}{/if}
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
			<summary class="collapse-title font-semibold">
				{current?.title ?? 'Settings'}
				{#if incomplete.size}{@render mark('Some filters need a duration')}{/if}
			</summary>
			<nav class="collapse-content" aria-label="Settings"><ul class="menu w-full p-0">{@render links()}</ul></nav>
		</details>
	</div>
	<div class="min-w-0 max-lg:mt-8">{@render children()}</div>
</div>
