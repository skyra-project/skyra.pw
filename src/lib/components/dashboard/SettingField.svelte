<script lang="ts">
	import type { Field } from '#lib/dashboard/pages.ts';
	import type { Guild, Language } from '#lib/dashboard/types.ts';
	import DurationInput from './DurationInput.svelte';
	import EmojiList from './EmojiList.svelte';
	import EntityList from './EntityList.svelte';
	import EntitySelect from './EntitySelect.svelte';
	import { getChannelGroups, getOtherChannelLabel, getRoleGroups } from './options.ts';
	import TextList from './TextList.svelte';

	interface Props {
		field: Field;
		value: unknown;
		/** Whether the value is not the saved one. */
		changed: boolean;
		/** Whether the value is the duration of a mute or a timeout, which need one. */
		needed: boolean;
		guild: Guild;
		languages: readonly Language[];
		onchange: (value: unknown) => void;
	}

	const { field, value, changed, needed, guild, languages, onchange }: Props = $props();

	const describedby = $derived(field.description ? `${field.key}-description` : undefined);
	const list = $derived((value ?? []) as string[]);
</script>

{#snippet description()}
	{#if field.description}<span id={describedby} class="block text-sm text-base-content/70">{field.description}</span>{/if}
{/snippet}

{#if field.type === 'toggle'}
	<label class="flex cursor-pointer items-center justify-between gap-4 py-3">
		<span><span class="font-medium">{field.label}</span>{@render description()}</span>
		<input type="checkbox" class="toggle toggle-primary" checked={value === true} onchange={(event) => onchange(event.currentTarget.checked)} />
	</label>
{:else if field.type === 'flags'}
	<fieldset class="py-3">
		<legend class="float-left mb-1 w-full font-medium">{field.label}</legend>
		{#each field.flags as [bit, label] (bit)}
			<label class="flex w-full cursor-pointer items-center gap-3 py-1">
				<input
					type="checkbox"
					class="checkbox checkbox-sm checkbox-primary"
					checked={(Number(value) & bit) !== 0}
					onchange={(event) => onchange(event.currentTarget.checked ? Number(value) | bit : Number(value) & ~bit)}
				/>
				{label}
			</label>
		{/each}
	</fieldset>
{:else}
	<div class="grid items-start gap-x-8 gap-y-2 py-3 md:grid-cols-2">
		<div>
			<label class="font-medium" for={field.key}>{field.label}</label>
			{@render description()}
		</div>
		{#if field.type === 'channel'}
			<EntitySelect
				id={field.key}
				groups={getChannelGroups(guild)}
				getOtherLabel={(id) => getOtherChannelLabel(guild, id)}
				value={value as string | null}
				none="None"
				onselect={onchange}
				{describedby}
			/>
		{:else if field.type === 'role'}
			<EntitySelect
				id={field.key}
				groups={getRoleGroups(guild, true)}
				value={value as string | null}
				none="None"
				onselect={onchange}
				{describedby}
			/>
		{:else if field.type === 'channels'}
			<EntityList
				id={field.key}
				groups={getChannelGroups(guild, field.voice)}
				getOtherLabel={(id) => getOtherChannelLabel(guild, id)}
				values={list}
				placeholder="Add a channel"
				{onchange}
				{describedby}
			/>
		{:else if field.type === 'roles'}
			<EntityList id={field.key} groups={getRoleGroups(guild, field.given)} values={list} placeholder="Add a role" {onchange} {describedby} />
		{:else if field.type === 'emojis'}
			<EmojiList id={field.key} emojis={guild.emojis} values={list} {onchange} {describedby} />
		{:else if field.type === 'texts'}
			<TextList id={field.key} kind={field.kind} values={list} placeholder={field.placeholder} {onchange} {describedby} />
		{:else if field.type === 'duration'}
			<DurationInput
				id={field.key}
				value={value as number | null}
				max={field.max}
				none={field.none}
				{needed}
				{changed}
				{onchange}
				{describedby}
			/>
		{:else if field.type === 'number'}
			<!-- Saved values can be over the limits, which must not prevent saving the others: -->
			<label class="input w-full">
				<input
					id={field.key}
					type="number"
					min={changed ? field.min : undefined}
					max={changed ? field.max : undefined}
					step="1"
					required
					aria-describedby={describedby}
					bind:value={() => value as number | null, (next) => onchange(next)}
				/>
				{#if field.unit}<span class="label">{field.unit}</span>{/if}
			</label>
		{:else if field.type === 'choice'}
			<select id={field.key} class="select w-full" aria-describedby={describedby} bind:value={() => value, (next) => onchange(next)}>
				{#each field.choices as [choice, label] (choice)}<option value={choice}>{label}</option>{/each}
			</select>
		{:else if field.type === 'language'}
			<!-- With `bind:value`, this would be blank after the saved language left the list: -->
			<select
				id={field.key}
				class="select w-full"
				aria-describedby={describedby}
				{value}
				onchange={(event) => onchange(event.currentTarget.value)}
			>
				{#if !languages.some((language) => language.code === value)}<option {value}>{value} (not available)</option>{/if}
				{#each languages as language (language.code)}<option value={language.code}>{language.name}</option>{/each}
			</select>
		{/if}
	</div>
{/if}
