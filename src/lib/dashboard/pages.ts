interface BaseField {
	/** The setting's name in Skyra's API. */
	key: string;
	label: string;
	description?: string;
}

export type Field = BaseField &
	(
		| { type: 'toggle' | 'language' | 'channel' | 'emojis' }
		/** A role that Skyra gives. */
		| { type: 'role' }
		| { type: 'roles'; /** Whether Skyra gives these roles. */ given?: boolean }
		| { type: 'channels'; voice?: boolean }
		| { type: 'number'; min: number; max: number; unit?: string }
		| {
				type: 'duration';
				/** The longest it can be, in milliseconds. */
				max: number;
				/** The label for no duration, if it can be left out. */
				none?: string;
				/** The setting with the punishment that lasts this long. Mutes and timeouts do need a duration. */
				punishment?: string;
		  }
		| { type: 'choice'; choices: readonly (readonly [value: number, label: string])[] }
		| { type: 'flags'; flags: readonly (readonly [bit: number, label: string])[] }
		| { type: 'texts'; kind: TextKind; placeholder: string; /** The most entries it can have. */ max?: number }
	);

export type TextKind = 'word' | 'website' | 'invite' | 'server';

export interface Section {
	title: string;
	description?: string;
	fields: readonly Field[];
}

export interface Page {
	id: string;
	title: string;
	/** A Tailwind CSS class. */
	icon: string;
	description: string;
	sections: readonly Section[];
}

const Day = 24 * 60 * 60 * 1000;

export const HardAction = { None: 0, Warning: 1, Kick: 2, Mute: 3, Softban: 4, Ban: 5, Timeout: 6 } as const;

/** The durations a mute or a timeout can have, from 5 seconds to 28 days, in milliseconds. */
export const TimeoutDuration = { Minimum: 5000, Maximum: 28 * Day } as const;

interface FilterOptions {
	id: string;
	title: string;
	icon: string;
	description: string;
	/** What the settings' names start with. */
	prefix: string;
	fields?: readonly Field[];
	remove?: string;
}

function makeFilter({ id, title, icon, description, prefix, fields = [], remove = 'Delete the message' }: FilterOptions): Page {
	return {
		id: `automod-${id}`,
		title,
		icon,
		description,
		sections: [
			{
				title: 'Filter',
				fields: [
					{ key: `${prefix}Enabled`, type: 'toggle', label: 'Enabled' },
					...fields,
					{
						key: `${prefix}SoftAction`,
						type: 'flags',
						label: 'On every match',
						flags: [
							[1, remove],
							[4, 'Warn the member in the channel'],
							[2, 'Post it in the moderation logs']
						]
					}
				]
			},
			{
				title: 'Punishment',
				description: 'What happens to members who keep doing it.',
				fields: [
					{
						key: `${prefix}HardAction`,
						type: 'choice',
						label: 'Punishment',
						choices: [
							[HardAction.None, 'None'],
							[HardAction.Warning, 'Warning'],
							[HardAction.Timeout, 'Timeout'],
							[HardAction.Mute, 'Mute'],
							[HardAction.Kick, 'Kick'],
							[HardAction.Softban, 'Softban'],
							[HardAction.Ban, 'Ban']
						]
					},
					{
						key: `${prefix}HardActionDuration`,
						type: 'duration',
						label: 'Duration',
						description: 'Mutes and timeouts need one, from 5 seconds to 28 days. Warnings and bans can be permanent.',
						max: 5 * 365 * Day,
						none: 'Permanent',
						punishment: `${prefix}HardAction`
					},
					{
						key: `${prefix}ThresholdMaximum`,
						type: 'number',
						label: 'Matches needed',
						description: 'How many times a member can match the filter before the punishment. With 0, they get it on every match.',
						min: 0,
						max: 100
					},
					{
						key: `${prefix}ThresholdDuration`,
						type: 'duration',
						label: 'Time to forget a match',
						description: 'Older matches do not count towards the punishment.',
						// Skyra stores it as a 32-bit integer, which fits almost 25 days:
						max: 24 * Day
					}
				]
			},
			{
				title: 'Exceptions',
				description: "The server's owner, moderators and administrators are always ignored.",
				fields: [
					{ key: `${prefix}IgnoredRoles`, type: 'roles', label: 'Ignored roles' },
					{ key: `${prefix}IgnoredChannels`, type: 'channels', label: 'Ignored channels' }
				]
			}
		]
	};
}

export const pages: readonly Page[] = [
	{
		id: 'general',
		title: 'General',
		icon: 'icon-[ph--gear-duotone]',
		description: 'The basics of how Skyra works in your server.',
		sections: [
			{
				title: 'Language',
				fields: [{ key: 'language', type: 'language', label: 'Language', description: 'The language Skyra uses in your server.' }]
			},
			{
				title: 'Media channels',
				fields: [
					{
						key: 'channelsMediaOnly',
						type: 'channels',
						label: 'Channels only for media',
						description: 'Skyra deletes the messages without attachments in them, except those from moderators.'
					}
				]
			}
		]
	},
	{
		id: 'roles',
		title: 'Roles',
		icon: 'icon-[ph--users-three-duotone]',
		description: 'Who runs your server, and the roles Skyra gives.',
		sections: [
			{
				title: 'Staff',
				fields: [
					{
						key: 'rolesAdmin',
						type: 'roles',
						label: 'Administrators',
						description: 'They can use this dashboard. With no roles, it is everyone who can manage the server.'
					},
					{
						key: 'rolesModerator',
						type: 'roles',
						label: 'Moderators',
						description: 'Automod ignores them. With no roles, it is everyone who can ban members.'
					}
				]
			},
			{
				title: 'New members',
				fields: [
					{ key: 'rolesInitial', type: 'role', label: 'For everyone', description: 'The role Skyra gives to those who join.' },
					{ key: 'rolesInitialHumans', type: 'role', label: 'For people', description: 'Only for those who are not bots.' },
					{ key: 'rolesInitialBots', type: 'role', label: 'For bots' }
				]
			},
			{
				title: 'Public roles',
				fields: [
					{
						key: 'rolesPublic',
						type: 'roles',
						given: true,
						label: 'Public roles',
						description: 'Every member can pick these for themselves.'
					},
					{
						key: 'rolesRemoveInitial',
						type: 'toggle',
						label: 'Replace the initial role',
						description: 'Takes away the role from when they joined once they pick a public one.'
					}
				]
			},
			{
				title: 'Punishments',
				description: 'The roles Skyra gives to mute or restrict a member.',
				fields: [
					{ key: 'rolesMuted', type: 'role', label: 'Muted' },
					{ key: 'rolesRestrictedAttachment', type: 'role', label: 'No attachments' },
					{ key: 'rolesRestrictedEmbed', type: 'role', label: 'No embeds' },
					{ key: 'rolesRestrictedEmoji', type: 'role', label: 'No external emojis' },
					{ key: 'rolesRestrictedReaction', type: 'role', label: 'No reactions' },
					{ key: 'rolesRestrictedVoice', type: 'role', label: 'No voice channels' }
				]
			}
		]
	},
	{
		id: 'moderation',
		title: 'Moderation',
		icon: 'icon-[ph--gavel-duotone]',
		description: 'What Skyra says and records when you punish someone.',
		sections: [
			{
				title: 'Messages',
				fields: [
					{ key: 'messagesModerationDm', type: 'toggle', label: 'Tell the member', description: 'Sends them a direct message about it.' },
					{
						key: 'messagesModeratorNameDisplay',
						type: 'toggle',
						label: "Show the moderator's name",
						description: 'In that direct message.'
					},
					{ key: 'messagesModerationMessageDisplay', type: 'toggle', label: 'Reply in the channel' },
					{ key: 'messagesModerationReasonDisplay', type: 'toggle', label: 'Show the reason', description: 'In the reply.' }
				]
			},
			{
				title: 'Actions outside Skyra',
				description: 'Makes a case when somebody does these without Skyra. They need a channel for the moderation logs.',
				fields: [
					{ key: 'eventsBanAdd', type: 'toggle', label: 'Bans' },
					{ key: 'eventsBanRemove', type: 'toggle', label: 'Removed bans' },
					{ key: 'eventsTimeout', type: 'toggle', label: 'Timeouts' }
				]
			}
		]
	},
	{
		id: 'logs',
		title: 'Logs',
		icon: 'icon-[ph--scroll-duotone]',
		description: 'Where Skyra posts what happens in your server. She does not log what has no channel.',
		sections: [
			{
				title: 'Moderation',
				fields: [
					{ key: 'channelsLogsModeration', type: 'channel', label: 'Cases' },
					{ key: 'channelsLogsPrune', type: 'channel', label: 'Messages deleted in bulk' }
				]
			},
			{
				title: 'Messages',
				fields: [
					{ key: 'channelsLogsMessageDelete', type: 'channel', label: 'Deleted' },
					{ key: 'channelsLogsMessageDeleteNsfw', type: 'channel', label: 'Deleted, in age-restricted channels' },
					{ key: 'channelsLogsMessageUpdate', type: 'channel', label: 'Edited' },
					{ key: 'channelsLogsMessageUpdateNsfw', type: 'channel', label: 'Edited, in age-restricted channels' },
					{ key: 'channelsLogsImage', type: 'channel', label: 'Images', description: 'Skyra uploads a copy of every image.' },
					{ key: 'channelsLogsReaction', type: 'channel', label: 'Reactions' }
				]
			},
			{
				title: 'Members',
				fields: [
					{ key: 'channelsLogsMemberAdd', type: 'channel', label: 'Joined' },
					{ key: 'channelsLogsMemberRemove', type: 'channel', label: 'Left, kicked or banned' },
					{ key: 'channelsLogsMemberNicknameUpdate', type: 'channel', label: 'Changed nickname' },
					{ key: 'channelsLogsMemberUsernameUpdate', type: 'channel', label: 'Changed username' },
					{ key: 'channelsLogsMemberRolesUpdate', type: 'channel', label: 'Changed roles' },
					{ key: 'channelsLogsVoiceChannel', type: 'channel', label: 'Joined, left or changed voice channel' }
				]
			},
			{
				title: 'Server',
				fields: [
					{ key: 'channelsLogsServerUpdate', type: 'channel', label: 'Server edited' },
					{ key: 'channelsLogsChannelCreate', type: 'channel', label: 'Channel created' },
					{ key: 'channelsLogsChannelUpdate', type: 'channel', label: 'Channel edited' },
					{ key: 'channelsLogsChannelDelete', type: 'channel', label: 'Channel deleted' },
					{ key: 'channelsLogsRoleCreate', type: 'channel', label: 'Role created' },
					{ key: 'channelsLogsRoleUpdate', type: 'channel', label: 'Role edited' },
					{ key: 'channelsLogsRoleDelete', type: 'channel', label: 'Role deleted' },
					{ key: 'channelsLogsEmojiCreate', type: 'channel', label: 'Emoji created' },
					{ key: 'channelsLogsEmojiUpdate', type: 'channel', label: 'Emoji edited' },
					{ key: 'channelsLogsEmojiDelete', type: 'channel', label: 'Emoji deleted' }
				]
			},
			{
				title: 'What to log',
				fields: [
					{ key: 'eventsIncludeBots', type: 'toggle', label: 'Log bots too', description: 'Their messages and voice channels.' },
					{
						key: 'eventsUnknownMessages',
						type: 'toggle',
						label: 'Log messages Skyra did not see',
						description: 'Such as old ones. Skyra does not know what they said.'
					},
					{
						key: 'eventsTwemojiReactions',
						type: 'toggle',
						label: 'Log reactions with standard emojis',
						description: 'When off, only custom emojis are logged.'
					},
					{ key: 'selfmodReactionsAllowed', type: 'emojis', label: 'Reactions to leave out' }
				]
			},
			{
				title: 'Channels to leave out',
				fields: [
					{ key: 'channelsIgnoreAll', type: 'channels', label: 'From every log' },
					{ key: 'messagesIgnoreChannels', type: 'channels', label: 'From message and reaction logs' },
					{ key: 'channelsIgnoreMessageDelete', type: 'channels', label: 'From deleted messages' },
					{ key: 'channelsIgnoreMessageEdit', type: 'channels', label: 'From edited messages' },
					{ key: 'channelsIgnoreReactionAdd', type: 'channels', label: 'From reactions' },
					{ key: 'channelsIgnoreVoiceActivity', type: 'channels', voice: true, label: 'From voice channels' }
				]
			}
		]
	},
	{
		id: 'automod',
		title: 'Automod',
		icon: 'icon-[ph--robot-duotone]',
		description: 'Skyra can act on her own on messages, reactions and names. Each filter has its own page.',
		sections: [
			{
				title: 'Exceptions',
				fields: [
					{
						key: 'selfmodIgnoredChannels',
						type: 'channels',
						label: 'Ignored channels',
						description: 'No filter works in these channels.'
					}
				]
			},
			{
				title: 'Names of new members',
				description:
					'Skyra gives a nickname to those who join with one of these names, unless they are bots or already have one. She needs the Manage Nicknames permission.',
				fields: [
					{
						key: 'namesDehoist',
						type: 'toggle',
						label: 'Move down names with symbols',
						description: 'Those that start with one, such as !, go from the top of the member list to the bottom.'
					},
					{
						key: 'namesClean',
						type: 'toggle',
						label: 'Make names readable',
						description:
							'Turns decorative letters into normal ones, so 𝓜𝓸𝓼𝓼 becomes Moss, and removes invisible characters. Other alphabets, accents and emojis stay.'
					}
				]
			}
		]
	},
	makeFilter({
		id: 'words',
		title: 'Words',
		icon: 'icon-[ph--chat-slash-duotone]',
		description: 'Matches messages with words you do not want.',
		prefix: 'selfmodFilter',
		fields: [
			{
				key: 'selfmodFilterRaw',
				type: 'texts',
				kind: 'word',
				label: 'Words',
				description: 'Start or end a word with * to also find it inside longer ones.',
				placeholder: 'Add a word',
				max: 500
			}
		]
	}),
	makeFilter({
		id: 'links',
		title: 'Links',
		icon: 'icon-[ph--link-duotone]',
		description: 'Matches messages with links to other websites.',
		prefix: 'selfmodLinks',
		fields: [
			{
				key: 'selfmodLinksAllowed',
				type: 'texts',
				kind: 'website',
				label: 'Allowed websites',
				description: 'Use *.example.com to allow all of its subdomains. Discord is always allowed.',
				placeholder: 'example.com',
				max: 500
			}
		]
	}),
	makeFilter({
		id: 'invites',
		title: 'Invites',
		icon: 'icon-[ph--envelope-open-duotone]',
		description: 'Matches messages with invites to other servers.',
		prefix: 'selfmodInvites',
		fields: [
			{ key: 'selfmodInvitesIgnoredCodes', type: 'texts', kind: 'invite', label: 'Allowed invites', placeholder: 'discord.gg/skyra' },
			{ key: 'selfmodInvitesIgnoredGuilds', type: 'texts', kind: 'server', label: 'Allowed servers', placeholder: "The server's ID" }
		]
	}),
	makeFilter({
		id: 'attachments',
		title: 'Attachments',
		icon: 'icon-[ph--paperclip-duotone]',
		description: 'Matches messages with files.',
		prefix: 'selfmodAttachments'
	}),
	makeFilter({
		id: 'capitals',
		title: 'Capital letters',
		icon: 'icon-[ph--text-aa-duotone]',
		description: 'Matches messages written mostly in capital letters.',
		prefix: 'selfmodCapitals',
		fields: [
			{ key: 'selfmodCapitalsMinimum', type: 'number', label: 'Shortest message to check', min: 5, max: 2000, unit: 'characters' },
			{ key: 'selfmodCapitalsMaximum', type: 'number', label: 'Capital letters needed', min: 10, max: 100, unit: '%' }
		]
	}),
	makeFilter({
		id: 'duplicates',
		title: 'Repeated messages',
		icon: 'icon-[ph--copy-duotone]',
		description: 'Matches messages that were sent many times in the same channel.',
		prefix: 'selfmodMessages',
		fields: [
			{ key: 'selfmodMessagesMaximum', type: 'number', label: 'Repetitions needed', min: 2, max: 100 },
			{
				key: 'selfmodMessagesQueueSize',
				type: 'number',
				label: 'Messages to remember',
				description: 'Skyra compares each message with the latest ones in the channel.',
				min: 10,
				max: 100
			}
		]
	}),
	makeFilter({
		id: 'newlines',
		title: 'New lines',
		icon: 'icon-[ph--paragraph-duotone]',
		description: 'Matches messages with too many lines.',
		prefix: 'selfmodNewlines',
		fields: [{ key: 'selfmodNewlinesMaximum', type: 'number', label: 'Lines allowed', min: 10, max: 100 }]
	}),
	makeFilter({
		id: 'emojis',
		title: 'Emojis',
		icon: 'icon-[ph--smiley-duotone]',
		description: 'Matches messages with too many emojis.',
		prefix: 'selfmodEmojis',
		fields: [{ key: 'selfmodEmojisMaximum', type: 'number', label: 'Emojis allowed', min: 1, max: 100 }]
	}),
	makeFilter({
		id: 'spoilers',
		title: 'Spoilers',
		icon: 'icon-[ph--eye-slash-duotone]',
		description: 'Matches messages with too many spoilers.',
		prefix: 'selfmodSpoilers',
		fields: [{ key: 'selfmodSpoilersMaximum', type: 'number', label: 'Spoilers allowed', min: 1, max: 100 }]
	}),
	makeFilter({
		id: 'reactions',
		title: 'Reactions',
		icon: 'icon-[ph--smiley-angry-duotone]',
		description: 'Matches reactions with emojis you do not want.',
		prefix: 'selfmodReactions',
		remove: 'Remove the reaction',
		fields: [{ key: 'selfmodReactionsBlocked', type: 'emojis', label: 'Blocked emojis' }]
	}),
	{
		id: 'automod-mentions',
		title: 'Mention spam',
		icon: 'icon-[ph--at-duotone]',
		description: 'Bans members who mention too many people in a short time.',
		sections: [
			{
				title: 'Filter',
				description: 'Mentioning a member is worth 1 point, a role is worth 2, and everyone is worth 5.',
				fields: [
					{ key: 'noMentionSpamEnabled', type: 'toggle', label: 'Enabled' },
					{ key: 'noMentionSpamAlerts', type: 'toggle', label: 'Warn members who are close to the ban' },
					{ key: 'noMentionSpamMentionsAllowed', type: 'number', label: 'Points allowed', min: 0, max: 1000 },
					{
						key: 'noMentionSpamTimePeriod',
						type: 'number',
						label: 'Time to forget the points',
						min: 0,
						max: 3600,
						unit: 'seconds'
					}
				]
			}
		]
	}
];

export function getPage(id: string): Page | undefined {
	return pages.find((page) => page.id === id);
}

export function getFields(page: Page): Field[] {
	return page.sections.flatMap((section) => section.fields);
}
