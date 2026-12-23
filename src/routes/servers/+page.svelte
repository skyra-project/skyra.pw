<script lang="ts">
	import { apps } from '#lib/apps.ts';
	import GuildIcon from '#lib/components/dashboard/GuildIcon.svelte';

	const { data } = $props();

	let search = $state('');

	const query = $derived(search.trim().toLowerCase());
	const guilds = $derived(data.guilds.filter((guild) => guild.name.toLowerCase().includes(query)));

	function getInvite(id: string) {
		const url = new URL(apps.skyra.invite);
		url.searchParams.set('guild_id', id);
		url.searchParams.set('disable_guild_select', 'true');
		return url.href;
	}
</script>

<svelte:head>
	<title>Your servers</title>
</svelte:head>

<h1 class="mt-24 text-5xl font-bold">Your servers</h1>

{#if data.guilds.length > 8}
	<label class="input mt-12 w-full max-w-2xl input-lg">
		<span class="icon-[ph--magnifying-glass] size-5 opacity-60"></span>
		<input type="search" bind:value={search} placeholder="Search a server..." aria-label="Search a server" />
	</label>
{/if}

<ul class="mt-12 grid w-full max-w-5xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
	{#each guilds as guild (guild.id)}
		<li class={['flex items-center gap-3 rounded-box p-4', guild.hasSkyra ? 'bg-base-200' : 'border border-dashed border-base-300']}>
			<GuildIcon {guild} />
			<span class="min-w-0 grow truncate font-semibold" title={guild.name}>{guild.name}</span>
			{#if guild.hasSkyra}
				<a href="/servers/{guild.id}/general" class="btn btn-primary btn-sm" aria-label="Settings of {guild.name}">Settings</a>
			{:else}
				<a href={getInvite(guild.id)} rel="external" class="btn btn-sm" aria-label="Add Skyra to {guild.name}">Add Skyra</a>
			{/if}
		</li>
	{/each}
</ul>

{#if data.isIncomplete}
	<p class="mt-6 alert w-full max-w-2xl alert-warning" role="status">
		Skyra could not check all of your servers, so some can be missing. Please try again in a few minutes.
	</p>
{:else if data.guilds.length === 0}
	<p class="text-center">There are no servers you can manage. You need the Manage Server permission, or one of Skyra's administrator roles.</p>
{/if}
{#if data.guilds.length > 0 && guilds.length === 0}
	<p class="text-center" role="status">There are no servers that match your search.</p>
{/if}
