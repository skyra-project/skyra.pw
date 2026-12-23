import { apps, type App, type AppId } from '#lib/apps.ts';
import type { User } from '#lib/user.ts';
import { error } from '@sveltejs/kit';
import { SKYRA_CLIENT_SECRET } from '$app/env/private';
import { SKYRA_CLIENT_ID } from '$app/env/public';
import { hasDashboard } from './api.ts';
import { fetchDiscord } from './discord.ts';
import { hasSessions, type Session } from './session.ts';

interface Credentials {
	clientId: string;
	clientSecret: string | undefined;
	hasDashboard: boolean;
}

/** The apps people can log in to. The other ones only have information pages. */
const credentials: Partial<Record<AppId, Credentials>> = {
	skyra: { clientId: SKYRA_CLIENT_ID, clientSecret: SKYRA_CLIENT_SECRET, hasDashboard }
};

export interface Login {
	app: App;
	clientId: string;
	clientSecret: string;
	/** The dashboard needs the user's servers, which takes keeping their token. */
	hasDashboard: boolean;
}

export const logins: readonly Login[] = Object.values(apps).flatMap((app) => {
	const entry = credentials[app.id];
	if (!hasSessions || !entry?.clientSecret) return [];

	return [{ app, clientId: entry.clientId, clientSecret: entry.clientSecret, hasDashboard: entry.hasDashboard }];
});

/** Whether people can use Skyra's dashboard, which takes being able to log in and out. */
export const hasDashboardLogin = logins.some((login) => login.app.id === 'skyra' && login.hasDashboard);

/** Gets the login of the app in a route's parameters, answering with a 404 when it has none. */
export function getLogin(id: string): Login {
	return logins.find((login) => login.app.id === id) ?? error(404, 'This page does not exist');
}

/** Gets the cookie that remembers a login until Discord answers. Each has its own, so several tabs can log in at once. */
export function getStateCookie(login: Login, state: string) {
	return `__Host-${login.app.id}-oauth-${state}`;
}

function getRedirectUri(login: Login, origin: string) {
	return `${origin}/oauth/${login.app.id}/callback`;
}

export function getAuthorizeUrl(login: Login, origin: string, state: string) {
	const params = new URLSearchParams({
		client_id: login.clientId,
		response_type: 'code',
		redirect_uri: getRedirectUri(login, origin),
		scope: login.hasDashboard ? 'identify guilds' : 'identify',
		state,
		// Skips Discord's screen for those who authorized the app before:
		prompt: 'none'
	});
	return `https://discord.com/oauth2/authorize?${params}`;
}

/** Exchanges the code Discord gave for the session of the user it belongs to. */
export async function fetchSession(login: Login, origin: string, code: string): Promise<Omit<Session, 'expiresAt'>> {
	const { access_token: token } = await fetchDiscord<{ access_token: string }>('/oauth2/token', {
		method: 'POST',
		body: new URLSearchParams({
			grant_type: 'authorization_code',
			code,
			redirect_uri: getRedirectUri(login, origin),
			client_id: login.clientId,
			client_secret: login.clientSecret
		})
	});

	const data = await fetchDiscord<{ id: string; username: string; global_name: string | null; avatar: string | null }>('/users/@me', {
		headers: { authorization: `Bearer ${token}` }
	});
	if (!data.id || !data.username) throw new Error('Discord answered without a user');
	const user: User = { id: data.id, name: data.global_name ?? data.username, avatar: data.avatar };
	return { user, token: login.hasDashboard ? token : null };
}

/** How long to wait before each new attempt to revoke a token. */
const RevokeDelays = [5000, 60_000, 600_000];

/** Makes Discord reject the token, so the session stops working even if somebody copied it. If Discord fails, it tries again later. */
export async function revokeToken(login: Login, token: string, attempt = 0) {
	try {
		await requestRevoke(login, token);
	} catch (error) {
		const delay = RevokeDelays[attempt];
		console.error(`Failed to revoke a token, ${delay ? `trying again in ${delay / 1000} seconds` : 'so it works until it expires'}:`, error);
		if (delay) setTimeout(() => void revokeToken(login, token, attempt + 1), delay).unref();
	}
}

async function requestRevoke(login: Login, token: string) {
	await fetchDiscord('/oauth2/token/revoke', {
		method: 'POST',
		body: new URLSearchParams({ token, token_type_hint: 'access_token', client_id: login.clientId, client_secret: login.clientSecret })
	});
}
