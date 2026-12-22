import { getAuthorizeUrl, getLogin, getStateCookie } from '#lib/server/oauth.ts';
import { HostCookie } from '#lib/server/session.ts';
import { redirect } from '@sveltejs/kit';
import { randomBytes } from 'node:crypto';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params, url, cookies }) => {
	const login = getLogin(params.app);

	// Only the browser that started the login can finish it:
	const state = randomBytes(24).toString('base64url');
	cookies.set(getStateCookie(login, state), getReturnPath(url), { ...HostCookie, maxAge: 600 });

	redirect(302, getAuthorizeUrl(login, url.origin, state), { external: true });
};

/** Gets the page to go back to after the login, which can only be one of this website. */
function getReturnPath(url: URL): string {
	const to = URL.parse(url.searchParams.get('to') ?? '/', url.origin);
	return to?.origin === url.origin && !/^\/(\/|oauth\/)/.test(to.pathname) ? to.pathname : '/';
}
