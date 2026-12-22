import { getFields, pages } from '#lib/dashboard/pages.ts';
import type { Settings } from '#lib/dashboard/types.ts';

const keys = pages.flatMap(getFields).map((field) => field.key);

/** Leaves out what the dashboard has no fields for, such as the roles Skyra remembers for each member, and repeated entries in lists. */
export function pickSettings(settings: Settings): Settings {
	return Object.fromEntries(keys.map((key) => [key, removeDuplicates(settings[key] ?? null)]));
}

function removeDuplicates(value: unknown): unknown {
	return Array.isArray(value) ? [...new Set(value)] : value;
}
