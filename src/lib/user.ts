export interface User {
	id: string;
	name: string;
	avatar: string | null;
}

export function getAvatarUrl(user: User) {
	if (user.avatar) return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.webp?size=64`;
	return `https://cdn.discordapp.com/embed/avatars/${(BigInt(user.id) >> 22n) % 6n}.png`;
}
