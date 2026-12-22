import { getCommands } from '#lib/server/commands.ts';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	try {
		return { categories: await getCommands() };
	} catch (cause) {
		console.error(cause);
		error(503, 'The commands are not available right now');
	}
};
