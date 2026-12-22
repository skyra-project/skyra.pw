<script lang="ts">
	interface Props {
		values: readonly string[];
		getLabel: (value: string) => string;
		getImage?: (value: string) => string | null;
		onremove: (value: string) => void;
	}

	const { values, getLabel, getImage, onremove }: Props = $props();
</script>

{#if values.length}
	<ul class="flex flex-wrap gap-2">
		{#each values as value (value)}
			<li class="flex max-w-full items-center gap-1 rounded-field bg-base-300 pl-3 text-sm">
				{#if getImage?.(value)}<img src={getImage(value)} alt="" class="size-5" />{/if}
				<span class="truncate">{getLabel(value)}</span>
				<button type="button" class="btn btn-square btn-ghost btn-sm" aria-label="Remove {getLabel(value)}" onclick={() => onremove(value)}>
					<span class="icon-[ph--x-bold]"></span>
				</button>
			</li>
		{/each}
	</ul>
{/if}
