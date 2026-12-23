import type { Cookies } from '@sveltejs/kit';
import { error, redirect } from '@sveltejs/kit';
import { DiscordError, getUserGuilds, type UserGuild } from './discord.ts';
import { hasDashboardLogin } from './oauth.ts';
import { deleteSession, getSession } from './session.ts';

interface DashboardUser {
	id: string;
	guilds: UserGuild[];
}

/** Gets who is using the dashboard, or sends them to log in. */
export async function requireUser(cookies: Cookies, pathname: string): Promise<DashboardUser> {
	return (await getUser(cookies)) ?? redirect(302, `/oauth/skyra/login?to=${encodeURIComponent(pathname)}`);
}

/**
 * Gets who is using the dashboard, or `null` if they have to log in.
 *
 * Their servers come from Discord with their token, so a session stops working once the token is revoked, which logging out does.
 */
export async function getUser(cookies: Cookies): Promise<DashboardUser | null> {
	if (!hasDashboardLogin) error(404, 'This page does not exist');

	const session = getSession(cookies, 'skyra');
	if (session?.token) {
		try {
			return { id: session.user.id, guilds: await getUserGuilds(session.token) };
		} catch (cause) {
			if (!(cause instanceof DiscordError) || cause.status !== 401) {
				console.error("Failed to get a user's servers:", cause);
				error(503, 'Discord is not available right now, please try again in a few minutes');
			}
		}
	}

	deleteSession(cookies, 'skyra');
	return null;
}
