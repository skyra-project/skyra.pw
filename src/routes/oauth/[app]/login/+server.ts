import { getAuthorizeUrl, getLogin } from '#lib/server/oauth.ts';
import { redirect } from '@sveltejs/kit';
import { randomBytes } from 'node:crypto';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params, url, cookies }) => {
	const login = getLogin(params.app);

	// Only the browser that started the login can finish it:
	const state = randomBytes(24).toString('base64url');
	cookies.set(login.stateCookie.name, state, { path: login.stateCookie.path, maxAge: 600, httpOnly: true, sameSite: 'lax' });

	redirect(302, getAuthorizeUrl(login, url.origin, state), { external: true });
};
