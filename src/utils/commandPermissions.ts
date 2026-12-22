import type { CommandPermissionChange } from '@config/types/ApiData';
import { GuildRoutes } from '@config/types/GuildRoutes';
import { commandPermissionsURL, LocalStorageKeys, type ExpirableLocalStorageStructure } from './constants';
import { Time } from './skyraUtils';
import { clearState, loadState, saveState } from './util';

interface PendingCommandPermissions {
	guildId: string;
	state: string;
	changes: CommandPermissionChange[];
	/** The code from Discord, `null` if the user cancelled, or `undefined` if they haven't come back yet. */
	code?: string | null;
}

type StoredCommandPermissions = ExpirableLocalStorageStructure<PendingCommandPermissions>;

/**
 * Keeps the changes and sends the user to Discord, which only accepts them with an extra permission from the user.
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
 * Handles the user coming back from Discord.
 * @returns The page to continue in, or `null` if this browser didn't send them.
 */
export function resumeCommandPermissions(state: string, code: string | null): string | null {
	const stored = loadState<StoredCommandPermissions>(LocalStorageKeys.CommandPermissions);
	if (!stored || stored.data.state !== state || stored.expire < Date.now()) return null;

	saveState<StoredCommandPermissions>(LocalStorageKeys.CommandPermissions, { ...stored, data: { ...stored.data, code } });
	return `/guilds/${stored.data.guildId}/${GuildRoutes.CommandPermissions}`;
}

/**
 * Takes the changes the user agreed to, which can only be done once.
 */
export function takeCommandPermissions(guildId: string): PendingCommandPermissions | null {
	const stored = loadState<StoredCommandPermissions>(LocalStorageKeys.CommandPermissions);
	if (!stored || stored.data.guildId !== guildId || stored.data.code === undefined) return null;

	clearState(LocalStorageKeys.CommandPermissions);
	return stored.expire < Date.now() ? null : stored.data;
}
