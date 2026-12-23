export interface Profile {
	name: string;
	/** Whether the profile is an app, which displays a badge next to its name. */
	app: boolean;
	/** An image's path, or an icon's CSS class. */
	avatar: { image: string } | { icon: string };
}

export const profiles = {
	artiel: { name: 'Artiel', app: true, avatar: { image: '/avatars/artiel.webp' } },
	iriss: { name: 'Iriss', app: true, avatar: { image: '/avatars/iriss.webp' } },
	nekokai: { name: 'Nekokai', app: true, avatar: { image: '/avatars/nekokai.webp' } },
	skyra: { name: 'Skyra', app: true, avatar: { image: '/avatars/skyra.webp' } },
	teryl: { name: 'Teryl', app: true, avatar: { image: '/avatars/teryl.webp' } },
	baddie: { name: 'Baddie', app: false, avatar: { icon: 'icon-[ph--smiley-angry-fill] text-error' } },
	stella: { name: 'Stella', app: false, avatar: { icon: 'icon-[ph--shooting-star-fill] text-info' } }
} as const satisfies Record<string, Profile>;

export type ProfileName = keyof typeof profiles;
