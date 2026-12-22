import { getFields, getPage, type Field } from '#lib/dashboard/pages.ts';
import { isValidValue, TimeoutDurationError } from '#lib/dashboard/values.ts';
import { SettingsError, updateSettings } from '#lib/server/api.ts';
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
			return { settings: pickSettings(await updateSettings(user.id, params.id, changes), fields) };
		} catch (cause) {
			if (cause instanceof SettingsError) return fail(400, { errors: cause.reasons.map((reason) => useLabel(fields, reason)) });
			throw cause;
		}
	}
};

function parseChanges(fields: readonly Field[], text: FormDataEntryValue | null): [key: string, value: unknown][] | null {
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
		return field !== undefined && isValidValue(field, value);
	});
	return valid && changes.length > 0 ? changes : null;
}

/** The API's reasons start with the setting's key, which only means something to developers. */
function useLabel(fields: readonly Field[], reason: string): string {
	const field = fields.find(({ key }) => reason.startsWith(`${key}: `));
	if (field?.type === 'duration' && reason.endsWith('a mute or timeout needs a duration')) return TimeoutDurationError;
	return field ? field.label + reason.slice(field.key.length) : reason;
}
