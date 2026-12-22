import { getLogin } from '#lib/server/oauth.ts';
import { deleteSession } from '#lib/server/session.ts';
import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ params, cookies }) => {
	const { app } = getLogin(params.app);
	deleteSession(cookies, app.id);
	redirect(303, app.path);
};
