import { getCommands } from '#lib/server/commands.ts';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	try {
		const categories = await getCommands();
		setHeaders({ 'cache-control': 'public, max-age=300' });
		return { categories };
	} catch (cause) {
		console.error(cause);
		error(503, 'The commands are not available right now');
	}
};
