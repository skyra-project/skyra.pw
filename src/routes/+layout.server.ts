import type { AppId } from '#lib/apps.ts';
import { logins } from '#lib/server/oauth.ts';
import { getSessionUser } from '#lib/server/session.ts';
import type { User } from '#lib/user.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies }) => {
	/** The apps people can log in to, with who is logged in to each. */
	const users: Partial<Record<AppId, User | null>> = {};
	for (const { app } of logins) users[app.id] = getSessionUser(cookies, app.id);
	return { users };
};
