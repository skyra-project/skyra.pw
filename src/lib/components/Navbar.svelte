<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { apps, type App } from '#lib/apps.ts';
	import SkyraLogo from './SkyraLogo.svelte';

	const { app }: { app: App } = $props();

	let y = $state(0);
	let menu = $state<HTMLDetailsElement>();
	let applications = $state<HTMLDetailsElement>();

	function closeMenus() {
		if (menu) menu.open = false;
		if (applications) applications.open = false;
	}

	onNavigate(closeMenus);

	function onclick(event: MouseEvent) {
		const target = event.target as Node;
		if (menu && !menu.contains(target)) menu.open = false;
		if (applications && !applications.contains(target)) applications.open = false;
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') closeMenus();
	}
</script>

<svelte:window bind:scrollY={y} {onclick} {onkeydown} />

{#snippet appLinks()}
	{#each Object.values(apps) as entry (entry.id)}
		<li>
			<a href={entry.path} aria-current={entry.id === app.id ? 'true' : undefined}>
				<span class={['size-4', entry.icon]} style:color={entry.color}></span>
				{entry.name}
			</a>
		</li>
	{/each}
{/snippet}

<header
	class={[
		'navbar sticky top-2 z-50 w-[calc(100%-1rem)] self-center rounded-xl transition-colors duration-250',
		y > 100 && 'bg-base-200/80 shadow-lg backdrop-blur-sm'
	]}
>
	<div class="navbar-start">
		<details bind:this={menu} class="dropdown lg:hidden">
			<summary class="btn btn-ghost" aria-label="Menu"><span class="icon-[ph--list] size-5"></span></summary>
			<ul class="dropdown-content menu z-1 mt-3 w-56 rounded-box bg-base-100 p-2 shadow-lg">
				{#if app.id === 'skyra'}
					<li><a href="/commands">Commands</a></li>
				{/if}
				<li>
					<span class="menu-title">Applications</span>
					<ul>{@render appLinks()}</ul>
				</li>
				<li>
					<a href={app.invite} rel="external"><span class="icon-[ph--plus-circle-duotone] size-4 text-success"></span> Add {app.name}</a>
				</li>
			</ul>
		</details>
		<a class="ml-1 flex items-center gap-2 text-2xl font-bold" href={app.path}>
			<SkyraLogo class="size-10" />
			{app.name}
		</a>
	</div>
	<nav class="navbar-center hidden gap-1 lg:flex" aria-label="Main">
		{#if app.id === 'skyra'}
			<a href="/commands" class="btn btn-ghost">Commands</a>
		{/if}
		<details bind:this={applications} class="group dropdown">
			<summary class="btn btn-ghost">
				Applications
				<span class="icon-[ph--caret-down] transition-transform group-open:rotate-180"></span>
			</summary>
			<ul class="dropdown-content menu z-1 mt-3 w-52 rounded-box bg-base-100 p-2 shadow-lg">{@render appLinks()}</ul>
		</details>
	</nav>
	<div class="navbar-end">
		<a href={app.invite} rel="external" class="btn btn-ghost max-lg:hidden">
			<span class="icon-[ph--plus-circle-duotone] size-5 text-success"></span> Add {app.name}
		</a>
	</div>
</header>
