import { LiveOrigin } from '#lib/links.ts';
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	// Search engines should only show the live website, and not others such as the beta:
	if (event.url.origin !== LiveOrigin) response.headers.set('x-robots-tag', 'noindex');
	return response;
};
