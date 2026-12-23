<script lang="ts">
	import type { Emoji } from '#lib/dashboard/types.ts';
	import { FullListError, getPendingError, makeCustomEmoji, MaxListLength, parseEmoji } from '#lib/dashboard/values.ts';
	import Chips from './Chips.svelte';
	import EntitySelect from './EntitySelect.svelte';

	interface Props {
		id: string;
		emojis: readonly Emoji[];
		values: readonly string[];
		onchange: (values: string[]) => void;
		describedby?: string;
	}

	const { id, emojis, values, onchange, describedby }: Props = $props();

	let text = $state('');
	let error = $state('');

	const names = $derived(new Map(emojis.map((emoji) => [makeCustomEmoji(emoji), emoji.name])));
	const available = $derived([...names].filter(([value]) => !values.includes(value)).map(([value, name]) => ({ id: value, label: `:${name}:` })));

	function getLabel(value: string) {
		if (value.includes('%')) return decodeURIComponent(value);
		return `:${names.get(value) ?? value.slice(1)}:`;
	}

	function getImage(value: string) {
		return value.includes('%') ? null : `https://cdn.discordapp.com/emojis/${value.slice(1)}.webp?size=32`;
	}

	function add(value: string | null) {
		if (!value || values.includes(value)) return true;
		if (values.length >= MaxListLength) {
			error = FullListError;
			return false;
		}

		error = '';
		onchange([...values, value]);
		return true;
	}

	function remove(value: string) {
		error = '';
		onchange(values.filter((entry) => entry !== value));
	}

	function addText() {
		if (!text.trim()) return;

		const value = parseEmoji(text);
		if (!value) error = 'This is not an emoji';
		else if (add(value)) text = '';
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter') return;
		// Otherwise it would save the settings:
		event.preventDefault();
		addText();
	}
</script>

<div class="flex w-full flex-col gap-2">
	<Chips {values} {getLabel} {getImage} onremove={remove} />
	<div class="join w-full">
		<input
			{id}
			type="text"
			class={['input join-item w-full', error && 'input-error']}
			placeholder="Write an emoji"
			autocomplete="off"
			aria-describedby={describedby}
			bind:value={text}
			oninput={() => (error = '')}
			{onkeydown}
			{@attach (input) => input.setCustomValidity(text.trim() && (error || getPendingError(text)))}
		/>
		<button type="button" class="btn join-item" onclick={addText}>Add</button>
	</div>
	<p class="text-sm text-error empty:hidden" role="alert">{error}</p>
	{#if available.length}
		<label class="sr-only" for="{id}-custom">Add one of the server's emojis</label>
		<EntitySelect id="{id}-custom" groups={[{ options: available }]} value={null} none="Add one of the server's emojis" onselect={add} />
	{/if}
</div>
