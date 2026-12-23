import { applyListEdit, type ListEdit } from '#lib/dashboard/lists.ts';
import { getFields, getPage, type Field } from '#lib/dashboard/pages.ts';
import { FullListError, isListField, isValidListEdit, isValidValue, MaxListLength, TimeoutDurationError } from '#lib/dashboard/values.ts';
import { getSettings, OutdatedError, SettingsError, updateSettings } from '#lib/server/api.ts';
import { getUser } from '#lib/server/dashboard.ts';
import { pickSettings } from '#lib/server/settings.ts';
import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	if (!getPage(params.page)) error(404, 'This page does not exist');
};

export const actions: Actions = {
	default: async ({ params, cookies, request }) => {
		const page = getPage(params.page) ?? error(404, 'This page does not exist');
		const user = await getUser(cookies);
		// Going to log in would lose the changes:
		if (!user) return fail(401, { loggedOut: true });
		if (!user.guilds.some((guild) => guild.id === params.id)) error(404, 'You are not in this server');

		const fields = getFields(page);
		const changes = parseChanges(fields, (await request.formData()).get('changes'));
		if (!changes) return fail(400, { errors: ['These settings are not valid'] });

		try {
			return { settings: pickSettings(await saveChanges(user.id, params.id, fields, changes), fields) };
		} catch (cause) {
			if (cause instanceof SettingsError) return fail(400, { errors: cause.reasons.map((reason) => useLabel(fields, reason)) });
			throw cause;
		}
	}
};

type Change = [key: string, value: unknown];

function parseChanges(fields: readonly Field[], text: FormDataEntryValue | null): Change[] | null {
	if (typeof text !== 'string') return null;

	let data: unknown;
	try {
		data = JSON.parse(text);
	} catch {
		return null;
	}
	if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;

	const changes = Object.entries(data);
	const valid = changes.every(([key, value]) => {
		const field = fields.find((field) => field.key === key);
		return field !== undefined && (isListField(field) ? isValidListEdit(field, value) : isValidValue(field, value));
	});
	return valid && changes.length > 0 ? changes : null;
}

/** How many times to try again when somebody else changes the same lists meanwhile. */
const MaxRetries = 3;

async function saveChanges(userId: string, guildId: string, fields: readonly Field[], changes: readonly Change[], retries = 0) {
	const lists = fields.filter(isListField).filter(({ key }) => changes.some(([changed]) => changed === key));
	if (!lists.length) return updateSettings(userId, guildId, changes);

	const settings = await getSettings(userId, guildId);
	const previous = Object.fromEntries(lists.map(({ key }) => [key, settings[key]]));
	try {
		return await updateSettings(userId, guildId, applyListEdits(changes, previous), previous);
	} catch (cause) {
		if (!(cause instanceof OutdatedError)) throw cause;
		if (retries === MaxRetries) error(409, 'Somebody else is changing these settings too, please try again');
		return saveChanges(userId, guildId, fields, changes, retries + 1);
	}
}

/** Turns the edits of lists into whole lists, which is what the API takes, from how they are saved now. */
function applyListEdits(changes: readonly Change[], previous: Record<string, unknown>): Change[] {
	return changes.map(([key, value]) => {
		if (!(key in previous)) return [key, value];

		const saved = new Set((previous[key] ?? []) as string[]);
		const list = applyListEdit([...saved], value as ListEdit);
		if (list.length > Math.max(MaxListLength, saved.size)) throw new SettingsError([`${key}: ${FullListError}`]);
		return [key, list];
	});
}

/** The API's reasons start with the setting's key, which only means something to developers. */
function useLabel(fields: readonly Field[], reason: string): string {
	const field = fields.find(({ key }) => reason.startsWith(`${key}: `));
	if (field?.type === 'duration' && reason.endsWith('a mute or timeout needs a duration')) return TimeoutDurationError;
	return field ? field.label + reason.slice(field.key.length) : reason;
}
