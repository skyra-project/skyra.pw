<script lang="ts">
	import type { TextKind } from '#lib/dashboard/pages.ts';
	import { parseText, TextErrors } from '#lib/dashboard/values.ts';
	import Chips from './Chips.svelte';

	interface Props {
		id: string;
		kind: TextKind;
		values: readonly string[];
		placeholder: string;
		onchange: (values: string[]) => void;
		describedby?: string;
	}

	const { id, kind, values, placeholder, onchange, describedby }: Props = $props();

	let text = $state('');
	let error = $state('');

	function add() {
		if (!text.trim()) return;

		const value = parseText(kind, text);
		if (value === null) {
			error = TextErrors[kind];
			return;
		}

		if (!values.includes(value)) onchange([...values, value]);
		text = '';
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter') return;
		// Otherwise it would save the settings:
		event.preventDefault();
		add();
	}
</script>

<div class="flex w-full flex-col gap-2">
	<Chips {values} getLabel={(value) => value} onremove={(value) => onchange(values.filter((entry) => entry !== value))} />
	<div class="join w-full">
		<input
			{id}
			type="text"
			class={['input join-item w-full', error && 'input-error']}
			{placeholder}
			autocomplete="off"
			aria-describedby={describedby}
			bind:value={text}
			oninput={() => (error = '')}
			{onkeydown}
		/>
		<button type="button" class="btn join-item" onclick={add}>Add</button>
	</div>
	<p class="text-sm text-error empty:hidden" role="alert">{error}</p>
</div>
