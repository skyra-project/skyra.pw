import { fetchUser, getLogin, getStateCookie } from '#lib/server/oauth.ts';
import { HostCookie, setSessionUser } from '#lib/server/session.ts';
import type { User } from '#lib/user.ts';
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

	let user: User;
	try {
		user = await fetchUser(login, url.origin, code);
	} catch (cause) {
		console.error(`Failed to log in to ${login.app.name}:`, cause);
		error(502, 'Discord could not log you in, please try again');
	}

	setSessionUser(cookies, login.app.id, user);
	redirect(302, returnPath);
};
