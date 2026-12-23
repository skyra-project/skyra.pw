import { apps, type App, type AppId } from '#lib/apps.ts';
import type { User } from '#lib/user.ts';
import { error } from '@sveltejs/kit';
import { SKYRA_CLIENT_SECRET } from '$app/env/private';
import { SKYRA_CLIENT_ID } from '$app/env/public';
import { hasSessions } from './session.ts';

const DiscordApi = 'https://discord.com/api/v10';

interface Credentials {
	clientId: string;
	clientSecret: string | undefined;
}

/** The apps people can log in to. The other ones only have information pages. */
const credentials: Partial<Record<AppId, Credentials>> = {
	skyra: { clientId: SKYRA_CLIENT_ID, clientSecret: SKYRA_CLIENT_SECRET }
};

export interface Login {
	app: App;
	clientId: string;
	clientSecret: string;
}

export const logins: readonly Login[] = Object.values(apps).flatMap((app) => {
	const entry = credentials[app.id];
	if (!hasSessions || !entry?.clientSecret) return [];

	return [{ app, clientId: entry.clientId, clientSecret: entry.clientSecret }];
});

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
		scope: 'identify',
		state,
		// Skips Discord's screen for those who authorized the app before:
		prompt: 'none'
	});
	return `https://discord.com/oauth2/authorize?${params}`;
}

/** Exchanges the code Discord gave for the user it belongs to. The access token isn't kept. */
export async function fetchUser(login: Login, origin: string, code: string): Promise<User> {
	const { access_token: token } = await request<{ access_token: string }>('/oauth2/token', {
		method: 'POST',
		body: new URLSearchParams({
			grant_type: 'authorization_code',
			code,
			redirect_uri: getRedirectUri(login, origin),
			client_id: login.clientId,
			client_secret: login.clientSecret
		})
	});

	const user = await request<{ id: string; username: string; global_name: string | null; avatar: string | null }>('/users/@me', {
		headers: { authorization: `Bearer ${token}` }
	});
	if (!user.id || !user.username) throw new Error('Discord answered without a user');
	return { id: user.id, name: user.global_name ?? user.username, avatar: user.avatar };
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
	const response = await fetch(`${DiscordApi}${path}`, { ...init, signal: AbortSignal.timeout(10_000) });
	if (!response.ok) throw new Error(`Discord answered ${path} with ${response.status}: ${await response.text()}`);
	return (await response.json()) as T;
}
