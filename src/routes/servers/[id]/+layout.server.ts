import type { Guild, Language } from '#lib/dashboard/types.ts';
import { getGuild, getLanguages, getSettings } from '#lib/server/api.ts';
import { requireUser } from '#lib/server/dashboard.ts';
import { pickSettings } from '#lib/server/settings.ts';
import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ params, cookies, untrack, url }) => {
	// The address changes with each page of settings, and they all share this data:
	const pathname = untrack(() => url.pathname);
	const user = await requireUser(cookies, pathname);
	if (!user.guilds.some((guild) => guild.id === params.id)) error(404, 'You are not in this server');

	const [guild, settings, languages] = await Promise.all([getGuild(user.id, params.id), getSettings(user.id, params.id), getLanguages(user.id)]);
	return {
		guild: pickGuild(guild),
		settings: pickSettings(settings),
		languages: languages.map(getLanguage).sort((a, b) => a.name.localeCompare(b.name))
	};
};

/** Gets what the dashboard shows of a server. The API sends much more. */
function pickGuild({ id, name, icon, channels, roles, emojis }: Guild): Guild {
	return {
		id,
		name,
		icon,
		channels: channels
			.filter((channel) => typeof channel.rawPosition === 'number')
			.map(({ id, name, type, parentId, rawPosition }) => ({ id, name, type, parentId, rawPosition })),
		roles: roles.map(({ id, name, color, rawPosition, managed, assignable }) => ({ id, name, color, rawPosition, managed, assignable })),
		emojis: emojis.map(({ id, name, animated }) => ({ id, name, animated }))
	};
}

function getLanguage(code: string): Language {
	const native = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code;
	const english = new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code;
	return { code, name: native === english ? english : `${english} (${native})` };
}
