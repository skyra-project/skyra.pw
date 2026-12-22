import { forgetGuilds } from '#lib/server/discord.ts';
import { getLogin, revokeToken } from '#lib/server/oauth.ts';
import { deleteSession, getSession } from '#lib/server/session.ts';
import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, cookies }) => {
	const login = getLogin(params.app);
	const token = getSession(cookies, login.app.id)?.token;
	deleteSession(cookies, login.app.id);

	if (token) {
		forgetGuilds(token);
		await revokeToken(login, token).catch((error) => console.error('Failed to revoke a token:', error));
	}

	redirect(303, login.app.path);
};
