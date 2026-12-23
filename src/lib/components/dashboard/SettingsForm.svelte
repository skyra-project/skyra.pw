<script lang="ts">
	import { applyAction, enhance, type SubmitFunction } from '$app/forms';
	import { beforeNavigate } from '$app/navigation';
	import { applyListEdit, getListEdit, type ListEdit } from '#lib/dashboard/lists.ts';
	import { HardAction, type Field, type Page } from '#lib/dashboard/pages.ts';
	import type { Guild, Language, Settings } from '#lib/dashboard/types.ts';
	import { findMissingDuration, needsDuration } from '#lib/dashboard/values.ts';
	import { fromAction } from 'svelte/attachments';
	import SettingField from './SettingField.svelte';

	interface Props {
		page: Page;
		guild: Guild;
		languages: readonly Language[];
		settings: Settings;
		onsave: (guildId: string, settings: Settings) => void;
	}

	const { page, guild, languages, settings, onsave }: Props = $props();

	/** What was changed, where lists only have what was added and removed. */
	let edits = $state.raw<Settings>({});
	let errors = $state.raw<string[]>([]);
	let loggedOut = $state(false);
	/** It is `unsure` when nobody knows whether Skyra saved the changes, so comparing with the saved settings would be wrong. */
	let status = $state<'idle' | 'saving' | 'saved' | 'unsure'>('idle');

	/** The edits that are not saved, since loading the settings again can show that some already are. */
	const changes = $derived(Object.fromEntries(Object.entries(edits).filter(([key]) => !isSaved(key, getValue(key)))));
	const isDirty = $derived(Object.keys(changes).length > 0);
	/** The saved mute or timeout without a duration, unless it was changed. */
	const endless = $derived.by(() => {
		const field = findMissingDuration(page, settings);
		return field?.type === 'duration' && !isChanged(field) ? settings[field.punishment!] : null;
	});

	function getSavedList(key: string) {
		return (settings[key] ?? []) as string[];
	}

	function getValue(key: string) {
		if (!(key in edits)) return settings[key];
		const edit = edits[key];
		return typeof edit === 'object' && edit !== null ? applyListEdit(getSavedList(key), edit as ListEdit) : edit;
	}

	/** Whether a value is the saved one. The order of a list does not matter. */
	function isSaved(key: string, value: unknown) {
		if (!Array.isArray(value)) return value === settings[key];
		const { add, remove } = getListEdit(getSavedList(key), value);
		return add.length === 0 && remove.length === 0;
	}

	function isChanged(field: Field) {
		return field.key in changes || (field.type === 'duration' && field.punishment !== undefined && field.punishment in changes);
	}

	function isNeeded(field: Field) {
		return field.type === 'duration' && field.punishment !== undefined && needsDuration(getValue(field.punishment));
	}

	function setValue(key: string, value: unknown) {
		const { [key]: _, ...rest } = changes;
		edits = isSaved(key, value) ? rest : { ...rest, [key]: Array.isArray(value) ? getListEdit(getSavedList(key), value) : value };
		status = 'idle';
	}

	function discard() {
		edits = {};
		errors = [];
		loggedOut = false;
	}

	const save: SubmitFunction = () => {
		// Another server can be open by the time the answer arrives:
		const guildId = guild.id;
		status = 'saving';
		return async ({ result }) => {
			status = 'idle';
			errors = [];
			loggedOut = result.type === 'failure' && result.data?.loggedOut === true;
			if (result.type === 'success') {
				onsave(guildId, result.data!.settings as Settings);
				edits = {};
				status = 'saved';
			} else if (result.type === 'failure') {
				errors = (result.data?.errors as string[] | undefined) ?? [];
			} else if (result.type === 'error') {
				// Showing the error page would lose the changes:
				errors = [result.error?.message ?? 'Something went wrong, please try again'];
				// Skyra refused these, but with others it could have saved the changes before something failed:
				const isRefused = result.status !== undefined && result.status >= 400 && result.status < 500;
				if (!isRefused) await checkSaved(guildId);
			} else {
				edits = {};
				await applyAction(result);
			}
		};
	};

	/** Loads the settings again to find out whether the changes were saved. */
	async function checkSaved(guildId: string) {
		status = 'saving';
		loggedOut = false;
		try {
			const response = await fetch(`/servers/${guildId}/settings.json`, { signal: AbortSignal.timeout(15_000) });
			loggedOut = response.status === 401;
			if (!response.ok) throw new Error(`The settings failed to load with ${response.status}`);
			onsave(guildId, await response.json());
		} catch {
			status = 'unsure';
			return;
		}

		edits = changes;
		if (isDirty) {
			status = 'idle';
		} else {
			errors = [];
			status = 'saved';
		}
	}

	beforeNavigate((navigation) => {
		if (!isDirty) return;
		// The browser asks by itself when leaving the website:
		if (navigation.willUnload || !confirm('You have changes that are not saved. Do you want to leave them?')) navigation.cancel();
	});
</script>

<h1 class="flex items-center gap-3 text-3xl font-bold"><span class={['size-8', page.icon]}></span> {page.title}</h1>
<p class="mt-2">{page.description}</p>
{#if endless !== null}
	<p class="mt-4 alert alert-warning">
		{#if endless === HardAction.Mute}
			This filter mutes members, but has no duration. Until you choose one, Skyra times them out for 28 days.
		{:else}
			This filter times members out, but has no duration. Until you choose one, the timeout does nothing.
		{/if}
	</p>
{/if}

<!-- Going back changes the address before the page, so without an action, this could save to the server that is still loading: -->
<form method="POST" action="/servers/{guild.id}/{page.id}" {@attach fromAction(enhance, () => save)}>
	<input type="hidden" name="changes" value={JSON.stringify(changes)} />

	<fieldset disabled={status === 'saving' || status === 'unsure'}>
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
							changed={isChanged(field)}
							needed={isNeeded(field)}
							onchange={(value) => setValue(field.key, value)}
						/>
					{/each}
				</div>
			</section>
		{/each}
	</fieldset>

	<div class="sticky bottom-4 z-10 mt-8 flex flex-col gap-2" aria-live="polite">
		{#if loggedOut}
			<p class="alert alert-error">
				<span>
					You are not logged in anymore{status === 'unsure' ? '' : ', so this was not saved'}.
					<a href="/oauth/skyra/login?to=/servers" target="_blank" rel="external" class="link">Log in again in a new tab</a>, then come back
					and {status === 'unsure' ? 'check again' : 'save'}.
				</span>
			</p>
		{/if}
		{#if errors.length}
			<ul class="alert block list-inside list-disc alert-error">
				{#each errors as error, index (index)}<li>{error}</li>{/each}
			</ul>
		{/if}
		{#if status === 'unsure'}
			<div class="flex flex-wrap items-center justify-end gap-2 rounded-box border border-base-300 bg-base-100 p-3 shadow-lg">
				<span class="grow font-medium">We could not find out if your changes were saved.</span>
				<button type="button" class="btn btn-primary" onclick={() => checkSaved(guild.id)}>Check again</button>
			</div>
		{:else if isDirty}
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
