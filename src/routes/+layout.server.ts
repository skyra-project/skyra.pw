import type { AppId } from '#lib/apps.ts';
import { hasDashboard } from '#lib/server/api.ts';
import { logins } from '#lib/server/oauth.ts';
import { getSession } from '#lib/server/session.ts';
import type { User } from '#lib/user.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies, setHeaders }) => {
	/** The apps people can log in to, with who is logged in to each. */
	const users: Partial<Record<AppId, User | null>> = {};
	for (const { app } of logins) users[app.id] = getSession(cookies, app.id)?.user ?? null;

	// The pages show who is logged in, so nothing between the server and the browser may store them:
	if (Object.values(users).some(Boolean)) setHeaders({ 'cache-control': 'private, no-store' });

	return { users, hasDashboard };
};
