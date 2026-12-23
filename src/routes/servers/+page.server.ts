import { getAccess } from '#lib/server/api.ts';
import { requireUser } from '#lib/server/dashboard.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const user = await requireUser(cookies, url.pathname);
	if (user.guilds.length === 0) return { guilds: [], isIncomplete: false };

	// Discord gives 200 servers at most, which is also what the API takes at once:
	const access = await getAccess(
		user.id,
		user.guilds.map((guild) => guild.id)
	);

	const canManage = new Map(access.map((entry) => [entry.id, entry.canManage]));
	const guilds = user.guilds
		.map(({ id, name, icon, manageable }) => ({ id, name, icon, manageable, hasSkyra: canManage.has(id) }))
		.filter((guild) => canManage.get(guild.id) ?? guild.manageable)
		.map(({ id, name, icon, hasSkyra }) => ({ id, name, icon, hasSkyra }))
		.sort((a, b) => Number(b.hasSkyra) - Number(a.hasSkyra) || a.name.localeCompare(b.name));
	// Skyra could not tell for some servers, for example while it starts, and Discord does not know about its administrator roles:
	const isIncomplete = user.guilds.some((guild) => canManage.get(guild.id) === null && !guild.manageable);
	return { guilds, isIncomplete };
};
