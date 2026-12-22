<script lang="ts">
	import { applyAction, enhance, type SubmitFunction } from '$app/forms';
	import { beforeNavigate } from '$app/navigation';
	import { getFields, HardAction, type Page } from '#lib/dashboard/pages.ts';
	import type { Guild, Language, Settings } from '#lib/dashboard/types.ts';
	import { fromAction } from 'svelte/attachments';
	import SettingField from './SettingField.svelte';

	interface Props {
		page: Page;
		guild: Guild;
		languages: readonly Language[];
		settings: Settings;
		onsave: (settings: Settings) => void;
	}

	const { page, guild, languages, settings, onsave }: Props = $props();

	let changes = $state.raw<Settings>({});
	let errors = $state.raw<string[]>([]);
	let loggedOut = $state(false);
	let status = $state<'idle' | 'saving' | 'saved'>('idle');

	const isDirty = $derived(Object.keys(changes).length > 0);
	const needsDuration = $derived(
		getFields(page).some(({ key }) => key.endsWith('HardAction') && getValue(key) === HardAction.Timeout && !getValue(`${key}Duration`))
	);

	function getValue(key: string) {
		return key in changes ? changes[key] : settings[key];
	}

	function setValue(key: string, value: unknown) {
		const { [key]: _, ...rest } = changes;
		changes = JSON.stringify(value) === JSON.stringify(settings[key]) ? rest : { ...rest, [key]: value };
		status = 'idle';
	}

	function discard() {
		changes = {};
		errors = [];
		loggedOut = false;
	}

	const save: SubmitFunction = () => {
		status = 'saving';
		return async ({ result }) => {
			status = 'idle';
			errors = [];
			loggedOut = result.type === 'failure' && result.data?.loggedOut === true;
			if (result.type === 'success') {
				onsave(result.data!.settings as Settings);
				changes = {};
				status = 'saved';
			} else if (result.type === 'failure') {
				errors = (result.data?.errors as string[] | undefined) ?? [];
			} else if (result.type === 'error') {
				// Showing the error page would lose the changes:
				errors = [result.error?.message ?? 'Something went wrong, please try again'];
			} else {
				changes = {};
				await applyAction(result);
			}
		};
	};

	beforeNavigate((navigation) => {
		if (!isDirty) return;
		// The browser asks by itself when leaving the website:
		if (navigation.willUnload || !confirm('You have changes that are not saved. Do you want to leave them?')) navigation.cancel();
	});
</script>

<h1 class="flex items-center gap-3 text-3xl font-bold"><span class={['size-8', page.icon]}></span> {page.title}</h1>
<p class="mt-2">{page.description}</p>

<form method="POST" {@attach fromAction(enhance, () => save)}>
	<input type="hidden" name="changes" value={JSON.stringify(changes)} />

	<fieldset disabled={status === 'saving'}>
		{#each page.sections as section (section.title)}
			<section class="mt-8 rounded-box bg-base-200 p-4 sm:p-6" aria-labelledby="section-{section.title}">
				<h2 id="section-{section.title}" class="text-xl font-semibold">{section.title}</h2>
				{#if section.description}<p class="text-sm text-base-content/70">{section.description}</p>{/if}
				<div class="mt-2 divide-y divide-base-300">
					{#each section.fields as field (field.key)}
						<SettingField
							{field}
							{guild}
							{languages}
							value={getValue(field.key)}
							changed={field.key in changes}
							onchange={(value) => setValue(field.key, value)}
						/>
					{/each}
				</div>
			</section>
		{/each}
	</fieldset>

	<div class="sticky bottom-4 z-10 mt-8 flex flex-col gap-2" aria-live="polite">
		{#if needsDuration}
			<p class="alert alert-warning">Timeouts do nothing without a duration.</p>
		{/if}
		{#if loggedOut}
			<p class="alert alert-error">
				<span>
					You are not logged in anymore, so this was not saved.
					<a href="/oauth/skyra/login?to=/servers" target="_blank" rel="external" class="link">Log in again in a new tab</a>, then come back
					and save.
				</span>
			</p>
		{/if}
		{#if errors.length}
			<ul class="alert block list-inside list-disc alert-error">
				{#each errors as error, index (index)}<li>{error}</li>{/each}
			</ul>
		{/if}
		{#if isDirty}
			<div class="flex flex-wrap items-center justify-end gap-2 rounded-box border border-base-300 bg-base-100 p-3 shadow-lg">
				<span class="grow font-medium">You have changes that are not saved.</span>
				<button type="button" class="btn btn-ghost" disabled={status === 'saving'} onclick={discard}>Discard</button>
				<button class="btn btn-primary" disabled={status === 'saving'}>
					{#if status === 'saving'}<span class="loading loading-sm loading-spinner"></span>{/if} Save
				</button>
			</div>
		{:else if status === 'saved'}
			<p class="alert alert-success"><span class="icon-[ph--check-bold]"></span> Saved.</p>
		{/if}
	</div>
</form>
