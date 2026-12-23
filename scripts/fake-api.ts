/**
 * A stand-in for the internal routes of Skyra's API, to work on the dashboard without running Skyra. It keeps the settings in
 * memory, and works with the servers your Discord account is in. Their IDs decide which of them have Skyra, and which you can manage.
 *
 * Run it with `yarn dev:api`, and set `SKYRA_API_URL` and `SKYRA_API_SECRET` as `.env.example` explains.
 */
import { createServer } from 'node:http';
import { getFields, HardAction, pages, TimeoutDuration, type Field } from '../src/lib/dashboard/pages.ts';
import { isTimeoutDuration, needsDuration } from '../src/lib/dashboard/values.ts';

const Port = Number(process.env.FAKE_API_PORT ?? 8282);
const Secret = process.env.SKYRA_API_SECRET ?? 'development-secret-for-yarn-dev-api';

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

// Two filters start as they could be saved before these punishments needed a duration, to see how the dashboard shows them:
const OldPunishments = [
	['selfmodLinksHardAction', HardAction.Mute],
	['selfmodInvitesHardAction', HardAction.Timeout]
];

function getSettings(id: string) {
	const settings =
		servers.get(id) ??
		Object.fromEntries([['id', id], ['stickyRoles', []], ...fields.map((field) => [field.key, getDefault(field)]), ...OldPunishments]);
	servers.set(id, settings);
	return settings;
}

type Access = 'missing' | 'denied' | 'allowed';

function getServerAccess(id: string): Access {
	const rest = BigInt(id) % 5n;
	return rest === 0n ? 'missing' : rest === 4n ? 'denied' : 'allowed';
}

const makeId = (index: number) => String(254360814063058944n + BigInt(index));
const makeChannel = (index: number, name: string, type: number, parent: number | null = null) => ({
	id: makeId(index),
	name,
	type,
	parentId: parent === null ? null : makeId(parent),
	rawPosition: index
});
const makeRole = (index: number, name: string, { managed = false, assignable = true } = {}) => ({
	id: makeId(100 + index),
	name,
	color: 0,
	rawPosition: index,
	managed,
	assignable
});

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
			{ id, name: '@everyone', color: 0, rawPosition: 0, managed: false, assignable: false },
			makeRole(1, 'Muted'),
			makeRole(2, 'Members'),
			makeRole(3, 'Skyra', { managed: true, assignable: false }),
			makeRole(4, 'Moderators', { assignable: false }),
			makeRole(5, 'Administrators', { assignable: false })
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
		const entries = (body.guildIds as string[]).map((id) => ({ id, access: getServerAccess(id) }));
		return respond(
			200,
			entries.filter(({ access }) => access !== 'missing').map(({ id, access }) => ({ id, canManage: access === 'allowed' }))
		);
	}

	const [, id, settings] = /^\/guilds\/(\d+)(\/settings)?$/.exec(request.url ?? '') ?? [];
	if (!id || getServerAccess(id) === 'missing') return respond(404, { error: 'Not Found' });
	if (getServerAccess(id) === 'denied') return respond(403, { error: 'Forbidden' });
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
	const next = { ...getSettings(id), ...Object.fromEntries(data) };
	for (const field of fields) {
		if (field.type !== 'duration' || !field.punishment || !data.some(([key]) => key === field.key || key === field.punishment)) continue;
		if (!needsDuration(next[field.punishment]) || isTimeoutDuration(next[field.key])) continue;
		const { Minimum, Maximum } = TimeoutDuration;
		errors.push(`${field.key}: ${next[field.key]} is not between ${Minimum} and ${Maximum}, and a mute or timeout needs a duration`);
	}
	if (errors.length) return respond(400, errors);

	for (const [key, value] of data) getSettings(id)[key] = value ?? getDefault(fields.find((field) => field.key === key)!);
	return respond(200, getSettings(id));
}).listen(Port, () => console.log(`The stand-in for Skyra's API is at http://localhost:${Port}`));
