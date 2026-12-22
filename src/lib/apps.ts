import { SKYRA_CLIENT_ID } from '$app/env/public';

export type AppId = 'artiel' | 'iriss' | 'nekokai' | 'skyra' | 'teryl';

export interface App {
	id: AppId;
	name: string;
	/** The landing page's path. */
	path: '/' | `/${AppId}`;
	/** A Tailwind CSS class for the app's icon. */
	icon: string;
	/** A CSS color. */
	color: string;
	/** The colors for the invite card's gradient. */
	gradient: [from: string, to: string];
	avatar: string;
	invite: string;
	purposes: readonly string[];
	description: string;
}

function makeInvite(clientId: string, permissions?: string) {
	const params = new URLSearchParams({ client_id: clientId, scope: 'bot applications.commands' });
	if (permissions) params.set('permissions', permissions);
	return `https://discord.com/oauth2/authorize?${params}`;
}

export const apps = {
	skyra: {
		id: 'skyra',
		name: 'Skyra',
		path: '/',
		icon: 'icon-[ph--shield-duotone]',
		color: 'var(--color-skyra)',
		gradient: ['oklch(from var(--color-skyra) calc(l + 0.1) c calc(h - 30))', 'oklch(from var(--color-skyra) calc(l - 0.1) c calc(h + 30))'],
		avatar: '/avatars/skyra.webp',
		invite: makeInvite(SKYRA_CLIENT_ID, '1633697524982'),
		purposes: ['Moderation', 'Logging'],
		description: "An app to help you manage your server's moderation and logging."
	},
	iriss: {
		id: 'iriss',
		name: 'Iriss',
		path: '/iriss',
		icon: 'icon-[ph--bookmarks-duotone]',
		color: 'var(--color-iriss)',
		gradient: [
			'oklch(from var(--color-iriss) calc(l - 0.12) calc(c + 0.05) calc(h + 10))',
			'oklch(from var(--color-iriss) calc(l - 0.3) calc(c + 0.04) calc(h - 10))'
		],
		avatar: '/avatars/iriss.webp',
		invite: makeInvite('948377113457745990', '326417868864'),
		purposes: ['Suggestions', 'Feedback'],
		description: "An app to help you manage the suggestions and feedback from your server's members."
	},
	teryl: {
		id: 'teryl',
		name: 'Teryl',
		path: '/teryl',
		icon: 'icon-[ph--books-duotone]',
		color: 'var(--color-teryl)',
		gradient: ['oklch(from var(--color-teryl) calc(l + 0.05) c calc(h + 20))', 'oklch(from var(--color-teryl) calc(l - 0.1) c h)'],
		avatar: '/avatars/teryl.webp',
		invite: makeInvite('948377583626637343'),
		purposes: ['Utilities', 'Miscellaneous'],
		description: 'An app to supercharge your server with many utility commands.'
	},
	nekokai: {
		id: 'nekokai',
		name: 'Nekokai',
		path: '/nekokai',
		icon: 'icon-[ph--cat-duotone]',
		color: 'var(--color-nekokai)',
		gradient: ['oklch(from var(--color-nekokai) l c calc(h + 20))', 'oklch(from var(--color-nekokai) calc(l - 0.15) c calc(h - 10))'],
		avatar: '/avatars/nekokai.webp',
		invite: makeInvite('939613684592934992', '16384'),
		purposes: ['Anime', 'Manga'],
		description: 'Do you like anime or manga? Nekokai is the perfect app for you!'
	},
	artiel: {
		id: 'artiel',
		name: 'Artiel',
		path: '/artiel',
		icon: 'icon-[ph--game-controller-duotone]',
		color: 'var(--color-artiel)',
		gradient: [
			'oklch(from var(--color-artiel) calc(l - 0.12) calc(c + 0.02) calc(h + 5))',
			'oklch(from var(--color-artiel) calc(l - 0.28) c calc(h - 20))'
		],
		avatar: '/avatars/artiel.webp',
		invite: makeInvite('948377028028145755', '51200'),
		purposes: ['Games', 'Fun'],
		description: "Sometimes servers feel boring and you're out of ideas to make it more fun, Artiel is here to help you with that!"
	}
} as const satisfies Record<AppId, App>;

/** Gets the app a page is about. Pages that aren't about a specific app belong to Skyra. */
export function getAppFromPath(pathname: string): App {
	const segment = pathname.split('/', 2)[1] ?? '';
	return Object.hasOwn(apps, segment) ? apps[segment as AppId] : apps.skyra;
}
