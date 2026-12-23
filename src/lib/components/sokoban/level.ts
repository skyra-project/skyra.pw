export const Tiles = {
	Empty: '0',
	Wall: '#',
	Player: 'P',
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
	[Tiles.Box]: 'Box',
	[Tiles.BoxTarget]: 'Box (on target)',
	[Tiles.Floor]: 'Floor',
	[Tiles.FloorTarget]: 'Target'
};

export const MinSize = 4;
export const MaxSize = 10;

/** Artiel's retry button holds the code in its ID, which can have 100 characters, 14 of them taken. */
const MaxCodeLength = 86;

/** Discord allows 2,000 characters per message. The rest is for the text Artiel adds when the player wins. */
const MaxMessageLength = 1850;

export const DefaultLevel = '00#####.###   #.#TPB  #.### BT#.#T##B #.# # T ##.#B ZBBT#.#   T  #.########';

/** Parses a level's code, where each row is separated by a period. */
export function parseLevel(code: string): Tile[][] {
	const lines = code.split('.');
	const width = Math.max(...lines.map((line) => line.length));
	return lines.map((line) => [...line.padEnd(width, Tiles.Empty)] as Tile[]);
}

/** Gets why a code cannot be parsed into a level, or `null` if it can. */
export function getCodeError(code: string): string | null {
	if (!/^[0#PBZT. ]+$/.test(code)) return 'The code has characters that are not part of a level';

	const { width, height } = getCodeSize(code);
	if (Math.min(width, height) < MinSize || Math.max(width, height) > MaxSize) {
		return `The level must be between ${MinSize}x${MinSize} and ${MaxSize}x${MaxSize}`;
	}

	return null;
}

function getCodeSize(code: string) {
	const lines = code.split('.');
	return { width: Math.max(...lines.map((line) => line.length)), height: lines.length };
}

export function serializeLevel(rows: readonly (readonly Tile[])[]): string {
	return rows.map((row) => row.slice(0, row.findLastIndex((tile) => tile !== Tiles.Empty) + 1).join('')).join('.');
}

export function resizeLevel(rows: readonly (readonly Tile[])[], width: number, height: number): Tile[][] {
	return Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => rows[y]?.[x] ?? Tiles.Empty));
}

/** Gets the length of the message Artiel draws a level with, where each tile is a custom emoji. */
function getMessageLength(code: string): number {
	const targets = code.replaceAll(/[^TZ]/g, '').length;
	const newLines = code.replaceAll(/[^.]/g, '').length;
	return (code.length - newLines) * '<:skw:1231690589737582602>'.length + targets + newLines;
}

/** Gets the reasons a level cannot be played, which is empty if it can. */
export function getLevelErrors(rows: readonly (readonly Tile[])[]): string[] {
	const tiles = rows.flat();
	const count = (...kinds: Tile[]) => tiles.filter((tile) => kinds.includes(tile)).length;

	const boxes = count(Tiles.Box, Tiles.BoxTarget);
	const targets = count(Tiles.BoxTarget, Tiles.FloorTarget);
	const players = count(Tiles.Player);

	const errors: string[] = [];
	if (boxes === 0) errors.push('You must place at least one box');
	if (targets === 0) errors.push('You must place at least one target');
	if (boxes !== targets) errors.push('The amount of boxes must match the amount of targets');
	if (players === 0) errors.push('You must place the player');
	if (players > 1) errors.push('You cannot have more than one player');

	// The code leaves out the empty tiles at the end of the rows, so its board may be narrower:
	const code = serializeLevel(rows);
	const { width, height } = getCodeSize(code);
	if (Math.min(width, height) < MinSize || (width === MinSize && height === MinSize)) {
		errors.push('The board must be at least 4x5 or 5x4, not counting the empty columns at the end');
	}

	if (code.length > MaxCodeLength || getMessageLength(code) > MaxMessageLength) {
		errors.push('The board is too big for Discord, make it smaller or leave more tiles empty at the end of the rows');
	}
	return errors;
}
