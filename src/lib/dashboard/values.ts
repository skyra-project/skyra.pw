import type { ListEdit } from './lists.ts';
import { getFields, HardAction, TimeoutDuration, type Field, type Page, type TextKind } from './pages.ts';
import type { Settings } from './types.ts';

const SnowflakePattern = /^\d{17,20}$/;
/** The most entries a list can have. Longer ones from before this limit can only get shorter. */
export const MaxListLength = 500;

/** Checks that a value has the shape its field takes. Skyra's API checks the rest, such as whether a role exists. */
export function isValidValue(field: Field, value: unknown): boolean {
	switch (field.type) {
		case 'toggle':
			return typeof value === 'boolean';
		case 'language':
			return typeof value === 'string' && /^[\w-]{2,12}$/.test(value);
		case 'channel':
		case 'role':
			return value === null || isSnowflake(value);
		case 'channels':
		case 'roles':
			return isList(value, isSnowflake);
		case 'emojis':
		case 'texts':
			return isList(value, isText);
		case 'number':
			return isInteger(value, field.min, field.max);
		case 'duration':
			return (value === null && field.none !== undefined) || isInteger(value, 0, field.max);
		case 'choice':
			return field.choices.some(([choice]) => choice === value);
		case 'flags':
			return isInteger(value, 0, 0b111);
	}
}

/** Whether a field has a list, which is edited by adding and removing entries. */
export function isListField(field: Field) {
	return field.type === 'channels' || field.type === 'roles' || field.type === 'emojis' || field.type === 'texts';
}

export function isValidListEdit(field: Field, value: unknown): value is ListEdit {
	if (typeof value !== 'object' || value === null || !('add' in value) || !('remove' in value)) return false;
	// Old entries that are not valid anymore can be removed too:
	return isValidValue(field, value.add) && isList(value.remove, (entry) => typeof entry === 'string', Infinity);
}

/** Whether a punishment cannot be permanent. */
export function needsDuration(action: unknown) {
	return action === HardAction.Mute || action === HardAction.Timeout;
}

/** Finds the missing duration of a mute or timeout, which could be saved without one before they needed it. */
export function findMissingDuration(page: Page, settings: Settings) {
	return getFields(page).find(
		(field) => field.type === 'duration' && field.punishment && needsDuration(settings[field.punishment]) && !settings[field.key]
	);
}

export function isTimeoutDuration(value: unknown) {
	return isInteger(value, TimeoutDuration.Minimum, TimeoutDuration.Maximum);
}

export const TimeoutDurationError = 'A mute or timeout needs a duration from 5 seconds to 28 days';

function isSnowflake(value: unknown): value is string {
	return typeof value === 'string' && SnowflakePattern.test(value);
}

function isText(value: unknown) {
	return typeof value === 'string' && value.length > 0 && value.length <= 256;
}

function isInteger(value: unknown, min: number, max: number) {
	return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function isList(value: unknown, check: (entry: unknown) => boolean, max = MaxListLength) {
	return Array.isArray(value) && value.length <= max && new Set(value).size === value.length && value.every(check);
}

/** Turns what somebody wrote into an entry for a list, or `null` if it isn't valid. */
export function parseText(kind: TextKind, text: string): string | null {
	text = text.trim();
	switch (kind) {
		case 'word':
			text = text.toLowerCase();
			return text.length >= 2 && text.length <= 32 && !/^\**$/.test(text) ? text : null;
		case 'website': {
			const [, wildcard = '', address = ''] = /^(\*\.)?(?:https?:\/\/)?(.*)$/i.exec(text)!;
			const hostname = URL.parse(`https://${address}`)?.hostname;
			return hostname && /^[^.*%]+(\.[^.*%]+)+$/.test(hostname) ? wildcard + hostname : null;
		}
		case 'invite':
			return /^(?:(?:https?:\/\/)?(?:discord\.gg|discord(?:app)?\.com\/invite)\/)?([\w-]{2,100})\/?$/i.exec(text)?.[1] ?? null;
		case 'server':
			return isSnowflake(text) ? text : null;
	}
}

export const TextErrors: Record<TextKind, string> = {
	word: 'A word needs between 2 and 32 characters',
	website: 'This is not the address of a website',
	invite: 'This is not an invite',
	server: "A server's ID is a number with at least 17 digits"
};

export const FullListError = `This list can have ${MaxListLength} entries at most, remove some to add others`;

/** What stops the settings from saving while an entry was written but not added, since it would be lost. */
export function getPendingError(text: string) {
	return text.trim() ? 'Add this to the list or clear it before saving' : '';
}

/** Turns an emoji into what Skyra stores for it, or `null` if it isn't one. */
export function parseEmoji(text: string): string | null {
	text = text.trim();
	// Some systems leave out the character that asks for an emoji's color:
	const emoji = [text, `${text}\uFE0F`].find((value) => /^\p{RGI_Emoji}$/v.test(value));
	return emoji ? encodeURIComponent(emoji) : null;
}

export function makeCustomEmoji(emoji: { id: string; animated: boolean }) {
	return `${emoji.animated ? 'a' : 's'}${emoji.id}`;
}
