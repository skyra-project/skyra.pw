<script lang="ts" module>
	export interface Option {
		id: string;
		label: string;
	}

	export interface OptionGroup {
		/** The label of the group, if there is more than one. */
		label?: string;
		/** Whether its options cannot be chosen. The current one stays if it is among them. */
		disabled?: boolean;
		options: Option[];
	}
</script>

<script lang="ts">
	import { getDeletedLabel } from './options.ts';

	interface Props {
		id: string;
		groups: readonly OptionGroup[];
		value: string | null;
		/** The label for no value. */
		none: string;
		/** Gets the label of a value that is not among the options. */
		getOtherLabel?: (value: string) => string;
		onselect: (value: string | null) => void;
		describedby?: string;
	}

	const { id, groups, value, none, getOtherLabel = getDeletedLabel, onselect, describedby }: Props = $props();

	const isKnown = $derived(value === null || groups.some((group) => group.options.some((option) => option.id === value)));

	function onchange(event: Event & { currentTarget: HTMLSelectElement }) {
		const id = event.currentTarget.value || null;
		// A full list refuses it, and then this has to keep showing the current value:
		event.currentTarget.value = value ?? '';
		onselect(id);
	}
</script>

<!-- With `bind:value`, Svelte would look for the chosen option again after a list took it out, and leave this blank: -->
<select {id} class="select w-full" aria-describedby={describedby} value={value ?? ''} {onchange}>
	<option value="">{none}</option>
	{#if !isKnown}
		<option {value}>{getOtherLabel(value!)}</option>
	{/if}
	<!-- Categories can share a name: -->
	{#each groups as group, index (index)}
		{#if group.label === undefined}
			{#each group.options as option (option.id)}<option value={option.id}>{option.label}</option>{/each}
		{:else}
			<optgroup label={group.label} disabled={group.disabled}>
				{#each group.options as option (option.id)}<option value={option.id}>{option.label}</option>{/each}
			</optgroup>
		{/if}
	{/each}
</select>
