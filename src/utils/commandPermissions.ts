import type { CommandPermissionChange } from '@config/types/ApiData';
import { GuildRoutes } from '@config/types/GuildRoutes';
import { commandPermissionsURL, LocalStorageKeys, type ExpirableLocalStorageStructure } from './constants';
import { Time } from './skyraUtils';

interface PendingCommandPermissions {
	guildId: string;
	changes: CommandPermissionChange[];
}

type StoredCommandPermissions = ExpirableLocalStorageStructure<PendingCommandPermissions>;

interface ReturnedCommandPermissions extends PendingCommandPermissions {
	/** The code from Discord, or `null` if the user cancelled. */
	code: string | null;
}

/** What the user came back from Discord with. It's only kept in memory, as the code is a credential. */
let returned: ReturnedCommandPermissions | null = null;

/** Each request has its own, as there may be another one in a different tab. */
const getStorageKey = (state: string) => `${LocalStorageKeys.CommandPermissions}:${state}`;

/**
 * Keeps the changes and sends the user to Discord, which only accepts them with an extra permission from the user.
 *
 * They're in the local storage rather than the session's because Discord's mobile app comes back in a new tab.
 * @returns Whether or not the browser kept the changes. If it didn't, the user stays here.
 */
export function requestCommandPermissions(guildId: string, changes: CommandPermissionChange[]): boolean {
	const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
	const pending: StoredCommandPermissions = { expire: Date.now() + Time.Minute * 15, data: { guildId, changes } };
	try {
		localStorage.setItem(getStorageKey(state), JSON.stringify(pending));
	} catch {
		// It's full or turned off:
		return false;
	}

	window.location.assign(commandPermissionsURL(state));
	return true;
}

/**
 * Handles the user coming back from Discord, which can only be done once.
 * @returns The page to continue in, or `null` if this browser didn't send them.
 */
export function resumeCommandPermissions(state: string, code: string | null): string | null {
	clearExpiredCommandPermissions();

	const key = getStorageKey(state);
	const stored = localStorage.getItem(key);
	if (stored === null) return null;

	localStorage.removeItem(key);
	const { guildId, changes } = (JSON.parse(stored) as StoredCommandPermissions).data;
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
	for (const key of Object.keys(localStorage).filter((key) => key.startsWith(getStorageKey('')))) {
		const { expire } = JSON.parse(localStorage.getItem(key)!) as StoredCommandPermissions;
		if (expire < Date.now()) localStorage.removeItem(key);
	}
}
