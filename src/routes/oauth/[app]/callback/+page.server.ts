import { fetchSession, getLogin, getStateCookie } from '#lib/server/oauth.ts';
import { HostCookie, setSession, type Session } from '#lib/server/session.ts';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, cookies }) => {
	const login = getLogin(params.app);

	const stateCookie = getStateCookie(login, url.searchParams.get('state') ?? '');
	const returnPath = cookies.get(stateCookie);
	if (!returnPath) error(400, 'This login expired, please try again');
	cookies.delete(stateCookie, HostCookie);

	// There is no code when the person cancels, and the page they came from could ask them to log in again:
	const code = url.searchParams.get('code');
	if (!code) redirect(302, login.app.path);

	let session: Omit<Session, 'expiresAt'>;
	try {
		session = await fetchSession(login, url.origin, code);
	} catch (cause) {
		console.error(`Failed to log in to ${login.app.name}:`, cause);
		error(502, 'Discord could not log you in, please try again');
	}

	setSession(cookies, login.app.id, session);
	redirect(302, returnPath);
};
