<script lang="ts">
	import Chips from './Chips.svelte';
	import EntitySelect, { type OptionGroup } from './EntitySelect.svelte';
	import { getDeletedLabel } from './options.ts';

	interface Props {
		id: string;
		groups: readonly OptionGroup[];
		values: readonly string[];
		/** The label of the list to add from. */
		placeholder: string;
		/** Gets the label of an entry that is not among the options. */
		getOtherLabel?: (value: string) => string;
		onchange: (values: string[]) => void;
		describedby?: string;
	}

	const { id, groups, values, placeholder, getOtherLabel = getDeletedLabel, onchange, describedby }: Props = $props();

	const labels = $derived(new Map(groups.flatMap((group) => group.options.map((option) => [option.id, option.label]))));
	const available = $derived(
		groups
			.map((group) => ({ ...group, options: group.options.filter((option) => !values.includes(option.id)) }))
			.filter((group) => group.options.length > 0)
	);
</script>

<div class="flex w-full flex-col gap-2">
	<Chips
		{values}
		getLabel={(value) => labels.get(value) ?? getOtherLabel(value)}
		onremove={(value) => onchange(values.filter((entry) => entry !== value))}
	/>
	<EntitySelect {id} groups={available} value={null} none={placeholder} {describedby} onselect={(value) => value && onchange([...values, value])} />
</div>
