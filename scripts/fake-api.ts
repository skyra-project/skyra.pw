/**
 * A stand-in for the internal routes of Skyra's API, to work on the dashboard without running Skyra. It keeps the settings in
 * memory, and answers for any server, so it works with the ones your Discord account is in.
 *
 * Run it with `yarn dev:api`, and set `SKYRA_API_URL` and `SKYRA_API_SECRET` as `.env.example` explains.
 */
import { createServer } from 'node:http';
import { getFields, pages, type Field } from '../src/lib/dashboard/pages.ts';

const Port = Number(process.env.FAKE_API_PORT ?? 8282);
const Secret = process.env.SKYRA_API_SECRET ?? 'development';

const fields = pages.flatMap(getFields);
const servers = new Map<string, Record<string, unknown>>();

function getDefault(field: Field): unknown {
	switch (field.type) {
		case 'toggle':
			return false;
		case 'language':
			return 'en-US';
		case 'number':
			return Math.max(field.min, 10);
		case 'duration':
			return field.none === undefined ? 60_000 : null;
		case 'flags':
		case 'choice':
			return 0;
		case 'channel':
		case 'role':
			return null;
		default:
			return [];
	}
}

function getSettings(id: string) {
	const settings =
		servers.get(id) ?? Object.fromEntries([['id', id], ['stickyRoles', []], ...fields.map((field) => [field.key, getDefault(field)])]);
	servers.set(id, settings);
	return settings;
}

const makeId = (index: number) => String(254360814063058944n + BigInt(index));
const makeChannel = (index: number, name: string, type: number, parent: number | null = null) => ({
	id: makeId(index),
	name,
	type,
	parentId: parent === null ? null : makeId(parent),
	rawPosition: index
});
const makeRole = (index: number, name: string, managed = false) => ({ id: makeId(100 + index), name, color: 0, rawPosition: index, managed });

function getGuild(id: string) {
	return {
		id,
		name: 'Development server',
		icon: null,
		channels: [
			makeChannel(0, 'welcome', 0),
			makeChannel(1, 'Community', 4),
			makeChannel(2, 'general', 0, 1),
			makeChannel(3, 'media', 0, 1),
			makeChannel(4, 'announcements', 5, 1),
			makeChannel(5, 'Lounge', 2, 1),
			makeChannel(6, 'Staff', 4),
			makeChannel(7, 'moderation-logs', 0, 6),
			makeChannel(8, 'message-logs', 0, 6)
		],
		roles: [
			{ id, name: '@everyone', color: 0, rawPosition: 0, managed: false },
			makeRole(1, 'Muted'),
			makeRole(2, 'Members'),
			makeRole(3, 'Skyra', true),
			makeRole(4, 'Moderators'),
			makeRole(5, 'Administrators')
		],
		emojis: [{ id: makeId(200), name: 'skyra', animated: false }]
	};
}

createServer(async (request, response) => {
	const respond = (status: number, body: unknown) => {
		console.log(status, request.method, request.url);
		response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
	};

	// The commands are public, so these are the real ones:
	if (request.url === '/commands') return respond(200, await (await fetch('https://api.skyra.pw/commands')).json());

	if (request.headers['x-internal-secret'] !== Secret) return respond(401, { error: 'Unauthorized' });
	if (!request.headers['x-user-id']) return respond(400, ['The user is missing']);

	const chunks: Buffer[] = [];
	for await (const chunk of request) chunks.push(chunk as Buffer);
	const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : null;

	const route = `${request.method} ${request.url}`;
	if (route === 'GET /languages') return respond(200, ['en-US', 'en-GB', 'es-ES', 'de', 'ja', 'pt-BR']);
	if (route === 'POST /guilds/access') {
		// One in three servers does not have Skyra, to see how those look:
		const guildIds = (body.guildIds as string[]).filter((_, index) => index % 3 !== 2);
		return respond(
			200,
			guildIds.map((id) => ({ id, canManage: true }))
		);
	}

	const [, id, settings] = /^\/guilds\/(\d+)(\/settings)?$/.exec(request.url ?? '') ?? [];
	if (!id) return respond(404, { error: 'Not Found' });
	if (request.method === 'GET') return respond(200, settings ? getSettings(id) : getGuild(id));
	if (request.method !== 'PATCH' || !settings) return respond(405, { error: 'Method Not Allowed' });

	const data = body.data as [key: string, value: unknown][];
	const guild = getGuild(id);
	const known = new Set([...guild.channels, ...guild.roles].map((entry) => entry.id));
	const errors = data.flatMap(([key, value]) => {
		const field = fields.find((field) => field.key === key);
		if (!field) return `${key}: This setting does not exist`;
		if (!/^(channel|role)s?$/.test(field.type) || value === null) return [];
		return [value].flat().flatMap((entry) => (known.has(entry as string) ? [] : `${key}: ${entry} does not exist in the server`));
	});
	if (errors.length) return respond(400, errors);

	for (const [key, value] of data) getSettings(id)[key] = value ?? getDefault(fields.find((field) => field.key === key)!);
	return respond(200, getSettings(id));
}).listen(Port, () => console.log(`The stand-in for Skyra's API is at http://localhost:${Port}`));
