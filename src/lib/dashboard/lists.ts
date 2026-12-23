/**
 * What somebody added to a list and removed from it. Saving this instead of the whole list keeps what others changed since the
 * page loaded, so for example a role that somebody else removed does not come back.
 */
export interface ListEdit {
	add: string[];
	remove: string[];
}

export function getListEdit(saved: readonly string[], list: readonly string[]): ListEdit {
	return { add: list.filter((entry) => !saved.includes(entry)), remove: saved.filter((entry) => !list.includes(entry)) };
}

export function applyListEdit(list: readonly string[], { add, remove }: ListEdit): string[] {
	return [...new Set([...list.filter((entry) => !remove.includes(entry)), ...add])];
}
