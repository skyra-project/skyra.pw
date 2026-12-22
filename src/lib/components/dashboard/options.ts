import type { Guild } from '#lib/dashboard/types.ts';
import type { OptionGroup } from './EntitySelect.svelte';

const ChannelType = { Text: 0, Voice: 2, Category: 4, Announcement: 5, Stage: 13 } as const;

/** Gets the channels to pick from, grouped by category in the order Discord shows them. */
export function getChannelGroups(guild: Guild, voice = false): OptionGroup[] {
	const types: number[] = voice ? [ChannelType.Voice, ChannelType.Stage] : [ChannelType.Text, ChannelType.Announcement];
	const channels = guild.channels.toSorted((a, b) => a.rawPosition - b.rawPosition);

	const getOptions = (parentId: string | null) =>
		channels
			.filter((channel) => types.includes(channel.type) && channel.parentId === parentId)
			.map((channel) => ({ id: channel.id, label: voice ? channel.name : `#${channel.name}` }));

	return [
		{ options: getOptions(null) },
		...channels
			.filter((channel) => channel.type === ChannelType.Category)
			.map((category) => ({ label: category.name, options: getOptions(category.id) }))
	].filter((group) => group.options.length > 0);
}

/** Gets the roles to pick from, from the highest to the lowest. */
export function getRoleGroups(guild: Guild, includeManaged = false): OptionGroup[] {
	const options = guild.roles
		// The role with the server's ID is the one everyone has:
		.filter((role) => role.id !== guild.id && (includeManaged || !role.managed))
		.toSorted((a, b) => b.rawPosition - a.rawPosition)
		.map((role) => ({ id: role.id, label: `@${role.name}` }));
	return [{ options }];
}
