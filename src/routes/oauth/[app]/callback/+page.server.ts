import { fetchUser, getLogin } from '#lib/server/oauth.ts';
import { setSessionUser } from '#lib/server/session.ts';
import type { User } from '#lib/user.ts';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, cookies }) => {
	const login = getLogin(params.app);

	const { name, path } = login.stateCookie;
	const [state, returnPath = login.app.path] = cookies.get(name)?.split(':') ?? [];
	cookies.delete(name, { path });
	if (!state || state !== url.searchParams.get('state')) error(400, 'This login expired, please try again');

	// There is no code when the person cancels:
	const code = url.searchParams.get('code');
	if (!code) redirect(302, returnPath);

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
