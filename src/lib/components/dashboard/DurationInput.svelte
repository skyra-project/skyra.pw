<script lang="ts" module>
	const Units = [
		{ label: 'seconds', value: 1000 },
		{ label: 'minutes', value: 60_000 },
		{ label: 'hours', value: 3_600_000 },
		{ label: 'days', value: 86_400_000 }
	];
</script>

<script lang="ts">
	import { isTimeoutDuration, TimeoutDurationError } from '#lib/dashboard/values.ts';

	interface Props {
		id: string;
		value: number | null;
		/** The longest it can be, in milliseconds. */
		max: number;
		/** The label for no duration, if it can be left out. */
		none?: string;
		/** Whether it is for a mute or a timeout, which need a duration. */
		needed: boolean;
		/** Whether the duration or its punishment are not the saved ones. */
		changed: boolean;
		onchange: (value: number | null) => void;
		describedby?: string;
	}

	const { id, value, max, none, needed, changed, onchange, describedby }: Props = $props();

	/** The last duration set here and its unit, which must not change while somebody writes. */
	let edited = $state.raw<{ value: number | null; unit: number }>();

	// The largest unit that shows the duration without decimals, unless it was set here:
	const unit = $derived(
		(edited?.value === value ? edited?.unit : undefined) ?? Units.findLast((unit) => value && value % unit.value === 0)?.value ?? 1000
	);
	const amount = $derived(value === null ? null : value / unit);
	// Old settings can lack it or be over the maximum, which must not prevent saving the others:
	const problem = $derived(needed && changed && !isTimeoutDuration(value) ? TimeoutDurationError : '');

	function set(value: number | null, unit: number) {
		edited = { value, unit };
		onchange(value);
	}
</script>

<div class="w-full">
	<div class="join w-full">
		<input
			{id}
			type="number"
			class={['input join-item w-full', problem && 'input-error']}
			min="0"
			max={changed ? Math.floor(max / unit) : undefined}
			step="any"
			required={none === undefined}
			placeholder={needed ? 'Choose a duration' : none}
			aria-describedby={describedby}
			bind:value={() => amount, (next) => set(next == null ? null : Math.round(next * unit), unit)}
			{@attach (input) => input.setCustomValidity(problem)}
		/>
		<select
			class="select join-item w-32 shrink-0"
			aria-label="Unit"
			bind:value={() => unit, (next) => set(amount === null ? null : Math.min(Math.round(amount * next), max), next)}
		>
			{#each Units as entry (entry.value)}<option value={entry.value}>{entry.label}</option>{/each}
		</select>
	</div>
	<p class="mt-2 text-sm text-error empty:hidden" role="alert">{problem}</p>
</div>
