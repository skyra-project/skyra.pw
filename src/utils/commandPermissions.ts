import type { CommandPermissionChange } from '@config/types/ApiData';
import { GuildRoutes } from '@config/types/GuildRoutes';
import { commandPermissionsURL, LocalStorageKeys, type ExpirableLocalStorageStructure } from './constants';
import { Time } from './skyraUtils';
import { clearState, loadState, saveState } from './util';

interface PendingCommandPermissions {
	guildId: string;
	changes: CommandPermissionChange[];
}

type StoredCommandPermissions = ExpirableLocalStorageStructure<PendingCommandPermissions & { state: string }>;

interface ReturnedCommandPermissions extends PendingCommandPermissions {
	/** The code from Discord, or `null` if the user cancelled. */
	code: string | null;
}

/** What the user came back from Discord with. It's only kept in memory, as the code is a credential. */
let returned: ReturnedCommandPermissions | null = null;

/**
 * Keeps the changes and sends the user to Discord, which only accepts them with an extra permission from the user.
 *
 * They're in the local storage rather than the session's because Discord's mobile app comes back in a new tab.
 */
export function requestCommandPermissions(guildId: string, changes: CommandPermissionChange[]) {
	const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
	saveState<StoredCommandPermissions>(LocalStorageKeys.CommandPermissions, {
		expire: Date.now() + Time.Minute * 15,
		data: { guildId, state, changes }
	});
	window.location.assign(commandPermissionsURL(state));
}

/**
 * Handles the user coming back from Discord, which can only be done once.
 * @returns The page to continue in, or `null` if this browser didn't send them.
 */
export function resumeCommandPermissions(state: string, code: string | null): string | null {
	clearExpiredCommandPermissions();

	const stored = loadState<StoredCommandPermissions>(LocalStorageKeys.CommandPermissions);
	if (stored?.data.state !== state) return null;

	clearState(LocalStorageKeys.CommandPermissions);
	const { guildId, changes } = stored.data;
	returned = { guildId, changes, code };
	return `/guilds/${guildId}/${GuildRoutes.CommandPermissions}`;
}

/**
 * Takes the changes the user agreed to, which can only be done once.
 */
export function takeCommandPermissions(guildId: string): ReturnedCommandPermissions | null {
	const pending = returned;
	returned = null;
	return pending?.guildId === guildId ? pending : null;
}

/**
 * Removes the changes of a user who never came back from Discord.
 */
export function clearExpiredCommandPermissions() {
	const stored = loadState<StoredCommandPermissions>(LocalStorageKeys.CommandPermissions);
	if (stored && stored.expire < Date.now()) clearState(LocalStorageKeys.CommandPermissions);
}
