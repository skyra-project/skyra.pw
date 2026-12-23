import type { Channel, Guild, Role } from '#lib/dashboard/types.ts';
import type { OptionGroup } from './EntitySelect.svelte';

const ChannelType = { Text: 0, Voice: 2, Category: 4, Announcement: 5, Stage: 13 } as const;

/** Gets the channels to pick from, grouped by category in the order Discord shows them. */
export function getChannelGroups(guild: Guild, voice = false): OptionGroup[] {
	const types: number[] = voice ? [ChannelType.Voice, ChannelType.Stage] : [ChannelType.Text, ChannelType.Announcement];
	const channels = guild.channels.toSorted((a, b) => a.rawPosition - b.rawPosition);

	const getOptions = (parentId: string | null) =>
		channels
			.filter((channel) => types.includes(channel.type) && channel.parentId === parentId)
			.map((channel) => ({ id: channel.id, label: getChannelLabel(channel) }));

	return [
		{ options: getOptions(null) },
		...channels
			.filter((channel) => channel.type === ChannelType.Category)
			.map((category) => ({ label: category.name, options: getOptions(category.id) }))
	].filter((group) => group.options.length > 0);
}

function getChannelLabel({ name, type }: Channel) {
	return type === ChannelType.Text || type === ChannelType.Announcement ? `#${name}` : name;
}

/** Gets the label of a saved channel that can't be picked, which can still exist with another type. */
export function getOtherChannelLabel(guild: Guild, id: string) {
	const channel = guild.channels.find((channel) => channel.id === id);
	return channel ? getChannelLabel(channel) : getDeletedLabel(id);
}

export function getDeletedLabel(id: string) {
	return `Deleted (${id})`;
}

/** Gets the roles to pick from, from the highest to the lowest. If Skyra gives them, the ones that can't be given are apart. */
export function getRoleGroups(guild: Guild, given = false): OptionGroup[] {
	// The role with the server's ID is the one everyone has:
	const roles = guild.roles.filter((role) => role.id !== guild.id).toSorted((a, b) => b.rawPosition - a.rawPosition);
	const canGive = (role: Role) => !given || (role.assignable ?? !role.managed);
	const getOptions = (roles: Role[]) => roles.map((role) => ({ id: role.id, label: `@${role.name}` }));

	return [
		{ options: getOptions(roles.filter(canGive)) },
		{ label: "You or Skyra can't give these", disabled: true, options: getOptions(roles.filter((role) => !canGive(role))) }
	].filter((group) => group.options.length > 0);
}
