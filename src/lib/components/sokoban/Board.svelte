<script lang="ts">
	import { TileNames, type Tile } from './level.ts';
	import TileIcon from './TileIcon.svelte';

	interface Props {
		rows: readonly (readonly Tile[])[];
		/** Called when a tile is clicked. If not set, the board is only a picture. */
		onplace?: (x: number, y: number) => void;
	}

	const { rows, onplace }: Props = $props();
</script>

<div
	class="grid w-fit"
	style:grid-template-columns="repeat({rows[0]?.length ?? 1}, minmax(0, 2rem))"
	role={onplace ? 'group' : 'img'}
	aria-label="Sokoban board"
>
	{#each rows as row, y (y)}
		{#each row as tile, x (x)}
			{#if onplace}
				<button
					type="button"
					class="cell cursor-pointer hover:outline-2 hover:-outline-offset-2 hover:outline-info focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-info"
					aria-label="Row {y + 1}, column {x + 1}: {TileNames[tile]}"
					onclick={() => onplace(x, y)}
				>
					<TileIcon {tile} />
				</button>
			{:else}
				<TileIcon {tile} class="cell" />
			{/if}
		{/each}
	{/each}
</div>

<style>
	@reference '../../../app.css';

	div :global(.cell) {
		@apply aspect-square bg-base-300 outline -outline-offset-1 outline-base-100;
	}
</style>
