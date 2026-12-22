import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// The website used to show the home page here too:
export const GET: RequestHandler = () => redirect(308, '/');
