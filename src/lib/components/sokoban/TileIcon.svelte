<script lang="ts">
	import { Tiles, type Tile } from './level.ts';

	const { tile, class: className }: { tile: Tile; class?: string } = $props();

	const id = $props.id();

	const isBox = $derived(tile === Tiles.Box || tile === Tiles.BoxTarget);
	const isFloor = $derived(!isBox && tile !== Tiles.Empty && tile !== Tiles.Wall);
	const isPlayer = $derived(tile === Tiles.Player || tile === Tiles.PlayerTarget);
	const isTarget = $derived(tile === Tiles.FloorTarget || tile === Tiles.PlayerTarget);

	const colors = $derived(
		tile === Tiles.BoxTarget
			? { light: '#8d6340', wood: '#714826', dark: '#57310c', accent: '#3998d5', metal: '#c7c7c7' }
			: { light: '#a07451', wood: '#835937', dark: '#69411e', accent: '#b6b6b6', metal: '#dadada' }
	);
</script>

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" aria-hidden="true" class={className}>
	{#if tile === Tiles.Wall}
		<rect fill="#333" width="256" height="256" />
		<path fill="#666" d="M256 240 256 144 144 144 144 240 256 240M112 144 0 144 0 240 112 240 112 144M240 112 240 16 16 16 16 112 240 112Z" />
		<path
			fill="#999"
			d="M0 128 0 144 112 144 112 128 0 128M256 144 256 128 128 128 128 240 144 240 144 144 256 144M240 16 240 0 0 0 0 112 16 112 16 16 240 16Z"
		/>
	{:else if isBox}
		<rect fill={colors.wood} x="16" y="16" width="224" height="224" />
		<path fill={colors.dark} d="M0 224 224 0 256 32 32 256ZM0 32 224 256 256 224 32 0Z" />
		<path fill={colors.light} d="M0 0H256V256H0ZM16 16V240H240V16Z" fill-rule="evenodd" />
		<path fill={colors.metal} d="M16 112H240V144H16ZM112 16H144V240H112Z" />
		<path fill={colors.accent} d="M0 0H32V32H0ZM224 0H256V32H224ZM0 224H32V256H0ZM224 224H256V256H224Z" />
		<circle fill={colors.accent} cx="128" cy="128" r="32" />
	{:else if isFloor}
		<pattern id="{id}-floor" viewBox="0 0 32 32" width="32" height="32" patternUnits="userSpaceOnUse">
			<path fill="#dadada" d="M16 0H32V16H16ZM0 16H16V32H0Z" />
		</pattern>
		<rect width="256" height="256" fill="#f3f3f3" />
		<rect width="256" height="256" fill="url(#{id}-floor)" />
		{#if isTarget}
			<path
				fill="#3998d5"
				stroke="#3998d5"
				stroke-width="16"
				stroke-linejoin="round"
				stroke-linecap="round"
				d="M35 128h65l-30-30v60l30-30M221 128h-65l30-30v60l-30-30M128 35v65l-30-30h60l-30 30M128 221v-65l-30 30h60l-30-30"
			/>
		{/if}
		{#if isPlayer}
			<circle fill="#b84682" cx="128" cy="70" r="45" />
			<path fill="#b84682" d="M78 127q-30 0-30 30C48 225 110 225 128 225C146 225 208 225 208 157q0-30-30-30" />
		{/if}
	{/if}
</svg>
