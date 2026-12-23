import type { Guild, Settings } from '#lib/dashboard/types.ts';
import { error } from '@sveltejs/kit';
import { SKYRA_API_SECRET, SKYRA_API_URL } from '$app/env/private';

/**
 * Whether the website can use the internal routes of Skyra's API, which the dashboard needs. The address has to be set too, so the
 * secret is never sent to the public API by default.
 */
export const hasDashboard = SKYRA_API_SECRET !== undefined && SKYRA_API_URL !== undefined;

const UnavailableError = 'Skyra is not available right now, please try again in a few minutes';

/** The reasons the API gave to reject new settings. */
export class SettingsError extends Error {
	public constructor(public readonly reasons: string[]) {
		super(reasons.join('\n'));
	}
}

/** The settings changed after they were read, so the new ones were not saved. */
export class OutdatedError extends Error {}

/** Gets which of these servers have Skyra, and whether the user can change its settings in each, or `null` if Skyra could not tell. */
export function getAccess(userId: string, guildIds: readonly string[]) {
	return request<{ id: string; canManage: boolean | null }[]>(userId, 'POST', '/guilds/access', { guildIds });
}

export function getGuild(userId: string, guildId: string) {
	return request<Guild>(userId, 'GET', `/guilds/${guildId}`);
}

export function getSettings(userId: string, guildId: string) {
	return request<Settings>(userId, 'GET', `/guilds/${guildId}/settings`);
}

/**
 * Changes a server's settings, where `null` sets one to its default. Returns all of them.
 * @param previous The values some of the changes were made from. If one is no longer the saved one, nothing changes and this throws
 * an {@link OutdatedError}.
 */
export function updateSettings(
	userId: string,
	guildId: string,
	changes: readonly (readonly [key: string, value: unknown])[],
	previous: Settings = {}
) {
	return request<Settings>(userId, 'PATCH', `/guilds/${guildId}/settings`, { guild_id: guildId, data: changes, previous });
}

let languages: { value: Promise<string[]>; expiresAt: number } | null = null;

/** Gets the languages Skyra speaks, which are the same for everyone. */
export function getLanguages(userId: string): Promise<string[]> {
	if (!languages || languages.expiresAt <= Date.now()) {
		const value = request<string[]>(userId, 'GET', '/languages');
		languages = { value, expiresAt: Date.now() + 600_000 };
		value.catch(() => (languages = null));
	}
	return languages.value;
}

async function request<T>(userId: string, method: string, path: string, body?: unknown): Promise<T> {
	let response: Response;
	try {
		response = await fetch(`${SKYRA_API_URL}${path}`, {
			method,
			headers: {
				'x-internal-secret': SKYRA_API_SECRET ?? '',
				'x-user-id': userId,
				...(body !== undefined && { 'content-type': 'application/json' })
			},
			body: body === undefined ? undefined : JSON.stringify(body),
			redirect: 'error',
			signal: AbortSignal.timeout(10_000)
		});
		if (response.ok) return (await response.json()) as T;
	} catch (cause) {
		console.error(`Failed to request ${method} ${path}:`, cause);
		error(503, UnavailableError);
	}

	if (response.status === 400) {
		const reasons: unknown = await response.json().catch(() => null);
		throw new SettingsError(Array.isArray(reasons) ? reasons.map(String) : ['Skyra rejected these settings']);
	}
	if (response.status === 409) throw new OutdatedError();
	if (response.status === 413) throw new SettingsError(['These changes are too long to save at once, please make fewer and save them first']);
	if (response.status === 403) error(403, "You can't change Skyra's settings in this server");
	if (response.status === 404) error(404, 'Skyra is not in this server');
	if (response.status === 429) error(429, 'You are going too fast, please wait a few seconds');
	// Skyra is starting:
	if (response.status === 503) error(503, UnavailableError);

	console.error(`Skyra answered ${method} ${path} with ${response.status}: ${await response.text()}`);
	error(502, 'Skyra could not answer, please try again in a few minutes');
}
