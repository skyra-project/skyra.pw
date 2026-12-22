import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// Discord used to send people here after they added Skyra to a server:
export const GET: RequestHandler = ({ url }) => {
	const id = url.searchParams.get('guild_id') ?? '';
	redirect(302, /^\d+$/.test(id) ? `/servers/${id}` : '/servers');
};
