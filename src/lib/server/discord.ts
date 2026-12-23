const DiscordApi = 'https://discord.com/api/v10';

/** How long a user's servers are remembered. A revoked token keeps working for this long at most. */
const GuildsLifetime = 60_000;

const Administrator = 1n << 3n;
const ManageGuild = 1n << 5n;

export class DiscordError extends Error {
	public constructor(
		public readonly status: number,
		path: string,
		body: string
	) {
		super(`Discord answered ${path} with ${status}: ${body}`);
	}
}

export async function fetchDiscord<T>(path: string, init: RequestInit): Promise<T> {
	const response = await fetch(`${DiscordApi}${path}`, { ...init, signal: AbortSignal.timeout(10_000) });
	if (!response.ok) throw new DiscordError(response.status, path, await response.text());
	return (await response.json()) as T;
}

export interface UserGuild {
	id: string;
	name: string;
	icon: string | null;
	/** Whether the user can add apps to the server. */
	manageable: boolean;
}

interface CacheEntry {
	guilds: Promise<UserGuild[]>;
	expiresAt: number;
}

const cache = new Map<string, CacheEntry>();

/** Gets the servers a user is in. They are only kept in memory, for a minute, since Discord limits how often they can be read. */
export function getUserGuilds(token: string): Promise<UserGuild[]> {
	const now = Date.now();
	for (const [key, entry] of cache) if (entry.expiresAt <= now) cache.delete(key);

	const cached = cache.get(token);
	if (cached) return cached.guilds;

	const guilds = fetchUserGuilds(token);
	cache.set(token, { guilds, expiresAt: now + GuildsLifetime });
	// A rejected token stays rejected, so there is no need to ask again:
	guilds.catch((error) => {
		if (!(error instanceof DiscordError) || error.status !== 401) cache.delete(token);
	});
	return guilds;
}

export function forgetGuilds(token: string) {
	cache.delete(token);
}

async function fetchUserGuilds(token: string): Promise<UserGuild[]> {
	const guilds = await fetchDiscord<{ id: string; name: string; icon: string | null; owner: boolean; permissions: string }[]>('/users/@me/guilds', {
		headers: { authorization: `Bearer ${token}` }
	});
	return guilds.map(({ id, name, icon, owner, permissions }) => ({
		id,
		name,
		icon,
		manageable: owner || (BigInt(permissions) & (Administrator | ManageGuild)) !== 0n
	}));
}
