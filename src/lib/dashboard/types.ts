export interface Channel {
	id: string;
	name: string;
	/** Discord's channel type. */
	type: number;
	parentId: string | null;
	rawPosition: number;
}

export interface Role {
	id: string;
	name: string;
	color: number;
	rawPosition: number;
	/** Whether the role belongs to an integration, so nobody can give it. */
	managed: boolean;
}

export interface Emoji {
	id: string;
	name: string;
	animated: boolean;
}

export interface Guild {
	id: string;
	name: string;
	icon: string | null;
	channels: Channel[];
	roles: Role[];
	emojis: Emoji[];
}

export type Settings = Record<string, unknown>;

export interface Language {
	code: string;
	name: string;
}
