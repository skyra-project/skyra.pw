<script lang="ts">
	import type { TextKind } from '#lib/dashboard/pages.ts';
	import { getPendingError, parseText, TextErrors } from '#lib/dashboard/values.ts';
	import Chips from './Chips.svelte';

	interface Props {
		id: string;
		kind: TextKind;
		values: readonly string[];
		/** The most entries the list can have. */
		max?: number;
		/** Whether the list is not the saved one. Saved lists can be over the maximum, which must not prevent saving the other settings. */
		changed: boolean;
		placeholder: string;
		onchange: (values: string[]) => void;
		describedby?: string;
	}

	const { id, kind, values, max = Infinity, changed, placeholder, onchange, describedby }: Props = $props();

	let text = $state('');
	let error = $state('');

	const tooLong = $derived(
		changed && values.length > max ? `This list can have ${max} entries at most, remove ${values.length - max} more to save it` : ''
	);

	function add() {
		if (!text.trim()) return;

		const value = parseText(kind, text);
		if (value === null) {
			error = TextErrors[kind];
			return;
		}

		if (!values.includes(value)) {
			if (values.length >= max) {
				error = `This list can have ${max} entries at most, remove some to add others`;
				return;
			}
			onchange([...values, value]);
		}
		text = '';
	}

	function remove(value: string) {
		error = '';
		onchange(values.filter((entry) => entry !== value));
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter') return;
		// Otherwise it would save the settings:
		event.preventDefault();
		add();
	}
</script>

<div class="flex w-full flex-col gap-2">
	<Chips {values} getLabel={(value) => value} onremove={remove} />
	<div class="join w-full">
		<input
			{id}
			type="text"
			class={['input join-item w-full', (error || tooLong) && 'input-error']}
			{placeholder}
			autocomplete="off"
			aria-describedby={describedby}
			bind:value={text}
			oninput={() => (error = '')}
			{onkeydown}
			{@attach (input) => input.setCustomValidity(tooLong || error || getPendingError(text))}
		/>
		<button type="button" class="btn join-item" onclick={add}>Add</button>
	</div>
	<p class="text-sm text-error empty:hidden" role="alert">{tooLong || error}</p>
</div>
