import { getFields, pages, type Field } from '#lib/dashboard/pages.ts';
import type { Settings } from '#lib/dashboard/types.ts';

const allFields = pages.flatMap(getFields);

/** Leaves out what the dashboard has no fields for, such as the roles Skyra remembers for each member, and repeated entries in lists. */
export function pickSettings(settings: Settings, fields: readonly Field[] = allFields): Settings {
	return Object.fromEntries(fields.map(({ key }) => [key, removeDuplicates(settings[key] ?? null)]));
}

function removeDuplicates(value: unknown): unknown {
	return Array.isArray(value) ? [...new Set(value)] : value;
}
