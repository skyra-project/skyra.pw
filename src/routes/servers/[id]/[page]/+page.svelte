<script lang="ts">
	import { page } from '$app/state';
	import SettingsForm from '#lib/components/dashboard/SettingsForm.svelte';
	import { getPage } from '#lib/dashboard/pages.ts';
	import type { Settings } from '#lib/dashboard/types.ts';

	const { data } = $props();

	const current = $derived(getPage(page.params.page!)!);

	// Saving answers with the new settings, which replace the ones this server was loaded with:
	let saved = $state.raw<{ loaded: Settings; settings: Settings }>();
	const settings = $derived(saved?.loaded === data.settings ? saved.settings : data.settings);
</script>

<svelte:head>
	<title>{current.title} · {data.guild.name}</title>
</svelte:head>

{#key `${data.guild.id}/${current.id}`}
	<SettingsForm
		page={current}
		guild={data.guild}
		languages={data.languages}
		{settings}
		onsave={(next) => (saved = { loaded: data.settings, settings: next })}
	/>
{/key}
