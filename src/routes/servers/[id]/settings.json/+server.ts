import { getSettings } from '#lib/server/api.ts';
import { getUser } from '#lib/server/dashboard.ts';
import { pickSettings } from '#lib/server/settings.ts';
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/** Gets the saved settings, for when the answer to saving them got lost. */
export const GET: RequestHandler = async ({ params, cookies }) => {
	const user = (await getUser(cookies)) ?? error(401, 'You are not logged in anymore');
	if (!user.guilds.some((guild) => guild.id === params.id)) error(404, 'You are not in this server');

	return json(pickSettings(await getSettings(user.id, params.id)), { headers: { 'cache-control': 'private, no-store' } });
};
