<script lang="ts">
	import { apps } from '#lib/apps.ts';
	import Seo from '#lib/components/Seo.svelte';
	import Board from '#lib/components/sokoban/Board.svelte';
	import {
		DefaultLevel,
		getCodeError,
		getLevelErrors,
		MaxSize,
		MinSize,
		parseLevel,
		resizeLevel,
		serializeLevel,
		TileNames,
		Tiles,
		type Tile
	} from '#lib/components/sokoban/level.ts';
	import TileIcon from '#lib/components/sokoban/TileIcon.svelte';

	let rows = $state(parseLevel(DefaultLevel));
	let selected = $state<Tile>(Tiles.Wall);
	let importing = $state('');
	let copied = $state(false);
	let dialog: HTMLDialogElement;

	const width = $derived(rows[0]!.length);
	const height = $derived(rows.length);
	const errors = $derived(getLevelErrors(rows));
	const code = $derived(serializeLevel(rows));
	const importError = $derived(importing ? getCodeError(importing) : null);

	async function copy() {
		await navigator.clipboard.writeText(code);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}

	function importLevel(event: SubmitEvent) {
		event.preventDefault();
		if (!importing || importError) return;
		rows = parseLevel(importing);
		importing = '';
		dialog.close();
	}
</script>

<Seo title="Sokoban level editor" description="Make your own Sokoban level and play it on Discord with Artiel." image={apps.artiel.avatar} />

<h1 class="mt-32 text-5xl font-bold">Sokoban</h1>
<p class="mt-6 mb-16 text-center">Make a level, copy its code, and play it with <code>/sokoban custom-level</code>.</p>

<div class="grid w-full grid-cols-1 rounded-xl bg-base-200 shadow-xl lg:grid-cols-2">
	<section class="flex flex-col items-center justify-between gap-8 p-4 max-lg:order-last" aria-label="Level">
		<div class="p-4"><Board {rows} onplace={(x, y) => (rows[y]![x] = selected)} /></div>
		<div class={['w-full rounded-xl bg-base-100 p-4 shadow-lg', errors.length > 0 && 'outline-2 outline-error']} aria-live="polite">
			{#if errors.length}
				<ul class="list-disc pl-5 font-semibold text-error">
					{#each errors as error (error)}<li>{error}</li>{/each}
				</ul>
			{:else}
				<h2 class="mb-3 text-xl font-semibold">
					<span class="icon-inline icon-[ph--share-fat-duotone] text-success"></span> Share code
				</h2>
				<div class="join flex w-full">
					<code class="join-item flex h-10 min-w-0 grow items-center bg-base-300 px-3 select-all">
						<span class="truncate whitespace-pre">{code}</span>
					</code>
					<button type="button" class="btn join-item btn-success" aria-label={copied ? 'Copied' : 'Copy the code'} onclick={copy}>
						<span class={['size-5', copied ? 'icon-[ph--check-bold]' : 'icon-[ph--clipboard-text-duotone]']}></span>
					</button>
				</div>
			{/if}
		</div>
	</section>

	<section class="rounded-xl bg-base-300 p-8" aria-label="Editor">
		<div class="flex items-center justify-between">
			<h2 class="text-3xl font-semibold">Editor</h2>
			<button type="button" class="btn btn-ghost" onclick={() => dialog.showModal()}>
				<span class="icon-[ph--download-simple-duotone] size-5"></span> Import
			</button>
		</div>

		<label class="mt-4 block">
			Width: {width}
			<input
				type="range"
				min={MinSize}
				max={MaxSize}
				class="range mt-1 w-full"
				bind:value={() => width, (value) => (rows = resizeLevel(rows, value, height))}
			/>
		</label>
		<label class="mt-2 block">
			Height: {height}
			<input
				type="range"
				min={MinSize}
				max={MaxSize}
				class="range mt-1 w-full"
				bind:value={() => height, (value) => (rows = resizeLevel(rows, width, value))}
			/>
		</label>

		<fieldset class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
			<legend class="mb-2">Pick a tile, then click on the board to place it.</legend>
			{#each Object.values(Tiles) as tile (tile)}
				<label
					class="flex cursor-pointer flex-col items-center gap-2 rounded-xl bg-base-200 p-3 text-center text-sm has-checked:outline-2 has-checked:outline-info has-focus-visible:outline-2"
				>
					<input type="radio" name="tile" value={tile} bind:group={selected} class="sr-only" />
					<TileIcon {tile} class="size-14 rounded-sm bg-base-300" />
					{TileNames[tile]}
				</label>
			{/each}
		</fieldset>
	</section>
</div>

<dialog bind:this={dialog} class="modal" aria-labelledby="import-title">
	<div class="modal-box">
		<h2 id="import-title" class="text-lg font-bold">Paste a level's code</h2>
		<form onsubmit={importLevel}>
			<input
				bind:value={importing}
				type="text"
				required
				placeholder={DefaultLevel}
				aria-label="Level code"
				aria-describedby="import-error"
				class={['input mt-4 w-full font-mono', importError && 'input-error']}
			/>
			<p id="import-error" class="mt-2 min-h-6 text-sm text-error">{importError}</p>
			<div class="modal-action">
				<button type="button" class="btn" onclick={() => dialog.close()}>Close</button>
				<button class="btn btn-success" disabled={!importing || importError !== null}>Import</button>
			</div>
		</form>
	</div>
	<form method="dialog" class="modal-backdrop"><button>Close</button></form>
</dialog>
