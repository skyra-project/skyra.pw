<script lang="ts">
	interface Props {
		label: string;
		options: readonly string[];
		value: number;
	}

	let { label, options, value = $bindable() }: Props = $props();

	const name = $props.id();

	function advance(by: -1 | 1) {
		value = (value + by + options.length) % options.length;
	}
</script>

<fieldset class="flex items-center gap-1 lg:flex-col">
	<legend class="sr-only">{label}</legend>
	<button type="button" class="arrow" aria-label="Previous" onclick={() => advance(-1)}>
		<span class="icon-[ph--caret-up-bold] size-4 max-lg:-rotate-90"></span>
	</button>
	{#each options as option, index (option)}
		<span class="tooltip flex lg:tooltip-right" data-tip={option}>
			<input type="radio" {name} value={index} bind:group={value} aria-label={option} class="dot" />
		</span>
	{/each}
	<button type="button" class="arrow" aria-label="Next" onclick={() => advance(1)}>
		<span class="icon-[ph--caret-down-bold] size-4 max-lg:-rotate-90"></span>
	</button>
</fieldset>

<style>
	@reference '../../app.css';

	.arrow {
		@apply flex size-6 cursor-pointer items-center justify-center rounded-full;
	}

	.dot {
		@apply size-4 cursor-pointer appearance-none rounded-full bg-base-content/20 transition-colors hover:bg-base-content/40;
	}

	.dot:checked {
		@apply bg-base-content/80;
	}

	.arrow:focus-visible,
	.dot:focus-visible {
		@apply outline-2 outline-offset-2 outline-primary;
	}

	@media not (hover: hover) {
		.dot {
			@apply size-6;
		}
	}
</style>
