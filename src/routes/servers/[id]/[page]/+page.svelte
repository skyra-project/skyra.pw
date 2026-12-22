<script lang="ts">
	import { page } from '$app/state';
	import SettingsForm from '#lib/components/dashboard/SettingsForm.svelte';
	import { getDashboard } from '#lib/dashboard/context.ts';
	import { getPage } from '#lib/dashboard/pages.ts';

	const { data } = $props();

	const current = $derived(getPage(page.params.page!)!);
	const dashboard = getDashboard();
</script>

<svelte:head>
	<title>{current.title} · {data.guild.name}</title>
</svelte:head>

{#key `${data.guild.id}/${current.id}`}
	<SettingsForm page={current} guild={data.guild} languages={data.languages} settings={dashboard.settings} onsave={dashboard.replace} />
{/key}
