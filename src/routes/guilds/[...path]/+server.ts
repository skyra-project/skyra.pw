import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// The dashboard used to be here:
export const GET: RequestHandler = ({ params }) => {
	const [id = ''] = params.path.split('/');
	redirect(302, /^\d+$/.test(id) ? `/servers/${id}` : '/servers');
};
