<script lang="ts" module>
	const Units = [
		{ label: 'seconds', value: 1000 },
		{ label: 'minutes', value: 60_000 },
		{ label: 'hours', value: 3_600_000 },
		{ label: 'days', value: 86_400_000 }
	];
</script>

<script lang="ts">
	import { MaxDuration } from '#lib/dashboard/pages.ts';
	import { isTimeoutDuration, TimeoutDurationError } from '#lib/dashboard/values.ts';

	interface Props {
		id: string;
		value: number | null;
		/** The label for no duration, if it can be left out. */
		none?: string;
		/** Whether it is for a mute or a timeout, which need a duration. */
		needed: boolean;
		/** Whether the duration or its punishment are not the saved ones. */
		changed: boolean;
		onchange: (value: number | null) => void;
		describedby?: string;
	}

	const { id, value, none, needed, changed, onchange, describedby }: Props = $props();

	let chosen = $state<number>();

	// The largest unit that shows the duration without decimals, unless another was chosen:
	const unit = $derived(chosen ?? Units.findLast((unit) => value && value % unit.value === 0)?.value ?? 1000);
	const amount = $derived(value === null ? null : value / unit);
	// Old settings can lack it, which must not prevent saving the others:
	const problem = $derived(needed && changed && !isTimeoutDuration(value) ? TimeoutDurationError : '');

	function setUnit(next: number) {
		const current = amount;
		chosen = next;
		if (current !== null) onchange(Math.min(Math.round(current * next), MaxDuration));
	}
</script>

<div class="w-full">
	<div class="join w-full">
		<input
			{id}
			type="number"
			class={['input join-item w-full', problem && 'input-error']}
			min="0"
			max={Math.floor(MaxDuration / unit)}
			step="any"
			required={none === undefined}
			placeholder={needed ? 'Choose a duration' : none}
			aria-describedby={describedby}
			bind:value={() => amount, (next) => onchange(next == null ? null : Math.round(next * unit))}
			{@attach (input) => input.setCustomValidity(problem)}
		/>
		<select class="select join-item w-32 shrink-0" aria-label="Unit" bind:value={() => unit, setUnit}>
			{#each Units as entry (entry.value)}<option value={entry.value}>{entry.label}</option>{/each}
		</select>
	</div>
	<p class="mt-2 text-sm text-error empty:hidden" role="alert">{problem}</p>
</div>
