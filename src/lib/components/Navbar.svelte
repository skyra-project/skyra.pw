<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { apps, type App } from '#lib/apps.ts';
	import { getAvatarUrl, type User } from '#lib/user.ts';
	import SkyraLogo from './SkyraLogo.svelte';

	interface Props {
		app: App;
		/** Who is logged in to the app, `null` for nobody, or `undefined` when the app has no login. */
		user: User | null | undefined;
		hasDashboard: boolean;
	}

	const { app, user, hasDashboard }: Props = $props();

	let y = $state(0);
	let menu = $state<HTMLDetailsElement>();
	let applications = $state<HTMLDetailsElement>();
	let account = $state<HTMLDetailsElement>();

	function closeMenus(target?: Node) {
		for (const element of [menu, applications, account]) {
			if (element && !(target && element.contains(target))) element.open = false;
		}
	}

	onNavigate(() => closeMenus());

	function onclick(event: MouseEvent) {
		closeMenus(event.target as Node);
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
		{#if user}
			<details bind:this={account} class="dropdown dropdown-end">
				<summary class="btn btn-ghost" aria-label="Account">
					<img src={getAvatarUrl(user)} alt="" class="size-7 rounded-full" />
					<span class="max-w-40 truncate max-sm:hidden">{user.name}</span>
				</summary>
				<ul class="dropdown-content menu z-1 mt-3 w-52 rounded-box bg-base-100 p-2 shadow-lg">
					<li class="truncate menu-title sm:hidden">{user.name}</li>
					{#if hasDashboard}
						<li><a href="/servers"><span class="icon-[ph--hard-drives-duotone] size-4 text-primary"></span> Your servers</a></li>
					{/if}
					<li>
						<form method="POST" action="/oauth/{app.id}/logout" class="p-0">
							<button class="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5">
								<span class="icon-[ph--sign-out-duotone] size-4 text-error"></span> Log out
							</button>
						</form>
					</li>
				</ul>
			</details>
		{:else if user === null}
			<a href="/oauth/{app.id}/login?to={encodeURIComponent(page.url.pathname)}" rel="external" class="btn btn-ghost">
				<span class="icon-[ph--sign-in-duotone] size-5"></span> Log in
			</a>
		{/if}
	</div>
</header>
