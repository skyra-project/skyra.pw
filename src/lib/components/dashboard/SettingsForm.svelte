<script lang="ts">
	import { applyAction, enhance, type SubmitFunction } from '$app/forms';
	import { beforeNavigate } from '$app/navigation';
	import { getListEdit } from '#lib/dashboard/lists.ts';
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

	let changes = $state.raw<Settings>({});
	let errors = $state.raw<string[]>([]);
	let loggedOut = $state(false);
	let status = $state<'idle' | 'saving' | 'saved'>('idle');

	/** The changes as they are sent, where lists only have what was added and removed. */
	const edits = $derived(
		Object.fromEntries(Object.entries(changes).map(([key, value]) => [key, Array.isArray(value) ? getListEdit(getSavedList(key), value) : value]))
	);
	const isDirty = $derived(Object.keys(changes).length > 0);
	/** The saved mute or timeout without a duration, unless it was changed. */
	const endless = $derived.by(() => {
		const field = findMissingDuration(page, settings);
		return field?.type === 'duration' && !isChanged(field) ? settings[field.punishment!] : null;
	});

	function getSavedList(key: string) {
		return (settings[key] ?? []) as string[];
	}

	/** Whether a value is the saved one. The order of a list does not matter. */
	function isSaved(key: string, value: unknown) {
		if (!Array.isArray(value)) return value === settings[key];
		const { add, remove } = getListEdit(getSavedList(key), value);
		return add.length === 0 && remove.length === 0;
	}

	function getValue(key: string) {
		return key in changes ? changes[key] : settings[key];
	}

	function isChanged(field: Field) {
		return field.key in changes || (field.type === 'duration' && field.punishment !== undefined && field.punishment in changes);
	}

	function isNeeded(field: Field) {
		return field.type === 'duration' && field.punishment !== undefined && needsDuration(getValue(field.punishment));
	}

	function setValue(key: string, value: unknown) {
		const { [key]: _, ...rest } = changes;
		changes = isSaved(key, value) ? rest : { ...rest, [key]: value };
		status = 'idle';
	}

	function discard() {
		changes = {};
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
	<input type="hidden" name="changes" value={JSON.stringify(edits)} />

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
