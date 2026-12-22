export const Tiles = {
	Empty: '0',
	Wall: '#',
	Player: 'P',
	PlayerTarget: 'X',
	Box: 'B',
	BoxTarget: 'Z',
	Floor: ' ',
	FloorTarget: 'T'
} as const;

export type Tile = (typeof Tiles)[keyof typeof Tiles];

export const TileNames: Record<Tile, string> = {
	[Tiles.Empty]: 'Empty',
	[Tiles.Wall]: 'Wall',
	[Tiles.Player]: 'Player',
	[Tiles.PlayerTarget]: 'Player (on target)',
	[Tiles.Box]: 'Box',
	[Tiles.BoxTarget]: 'Box (on target)',
	[Tiles.Floor]: 'Floor',
	[Tiles.FloorTarget]: 'Target'
};

export const MinSize = 4;
export const MaxSize = 10;

export const DefaultLevel = '00#####.###   #.#TPB  #.### BT#.#T##B #.# # T ##.#B ZBBT#.#   T  #.########';

/** Parses a level's code, where each row is separated by a period. */
export function parseLevel(code: string): Tile[][] {
	const lines = code.split('.');
	const width = Math.max(...lines.map((line) => line.length));
	return lines.map((line) => [...line.padEnd(width, Tiles.Empty)] as Tile[]);
}

/** Gets why a code cannot be parsed into a level, or `null` if it can. */
export function getCodeError(code: string): string | null {
	if (!/^[0#PXBZT. ]+$/.test(code)) return 'The code has characters that are not part of a level';

	const lines = code.split('.');
	const width = Math.max(...lines.map((line) => line.length));
	if (Math.min(width, lines.length) < MinSize || Math.max(width, lines.length) > MaxSize) {
		return `The level must be between ${MinSize}x${MinSize} and ${MaxSize}x${MaxSize}`;
	}

	return null;
}

export function serializeLevel(rows: readonly (readonly Tile[])[]): string {
	return rows.map((row) => row.slice(0, row.findLastIndex((tile) => tile !== Tiles.Empty) + 1).join('')).join('.');
}

export function resizeLevel(rows: readonly (readonly Tile[])[], width: number, height: number): Tile[][] {
	return Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => rows[y]?.[x] ?? Tiles.Empty));
}

/** Gets the reasons a level cannot be played, which is empty if it can. */
export function getLevelErrors(rows: readonly (readonly Tile[])[]): string[] {
	const tiles = rows.flat();
	const count = (...kinds: Tile[]) => tiles.filter((tile) => kinds.includes(tile)).length;

	const boxes = count(Tiles.Box, Tiles.BoxTarget);
	const targets = count(Tiles.BoxTarget, Tiles.FloorTarget, Tiles.PlayerTarget);
	const players = count(Tiles.Player, Tiles.PlayerTarget);

	const errors: string[] = [];
	if (boxes === 0) errors.push('You must place at least one box');
	if (targets === 0) errors.push('You must place at least one target');
	if (boxes !== targets) errors.push('The amount of boxes must match the amount of targets');
	if (players === 0) errors.push('You must place the player');
	if (players > 1) errors.push('You cannot have more than one player');
	if (rows.length === MinSize && rows[0]?.length === MinSize) errors.push('The board must be at least 4x5 or 5x4');
	return errors;
}
