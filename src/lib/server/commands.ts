import { SKYRA_API_URL } from '$app/env/private';
import { Marked } from 'marked';

export interface Command {
	name: string;
	description: string;
	/** Who can use the command by default, or `null` if everyone can. */
	access: string | null;
	/** The sections with more information, in HTML. */
	details: { title: string; html: string }[];
}

export interface CommandCategory {
	name: string;
	commands: Command[];
}

/** The parts of the API's commands that this page uses. */
interface ApiCommand {
	category: string;
	/** Describes the message command, like `extendedHelp`. */
	description: string;
	extendedHelp?: {
		extendedHelp?: string | string[];
		explainedUsage?: [name: string, description: string][];
		possibleFormats?: [name: string, example: string][];
		reminder?: string | string[];
	};
	name: string;
	/** The slash command's name, or `null` if there is none. Older versions of the API don't send it. */
	slashName?: string | null;
	/** Older versions of the API don't send it. */
	slashDescription?: string | null;
	/** The texts for the slash command. Older versions of the API don't send it. */
	slashHelp?: { extendedHelp?: string | string[]; reminder?: string | string[] };
	/** Discord's default permissions for the slash command, or `null` if everyone can use it. Older versions of the API don't send it. */
	slashPermissions?: string | null;
	/** Older versions of the API don't send it. */
	slashOptions?: SlashOption[];
	/** The access the message command requires. */
	permissionLevel: number;
}

interface SlashOption {
	/** Discord's option type. */
	type: number;
	name: string;
	description: string;
	required: boolean;
	/** The names of the values the option takes, if they are limited. */
	choices?: string[];
	/** The options of a subcommand, or the subcommands of a group. */
	options?: SlashOption[];
}

const OptionType = { Subcommand: 1, SubcommandGroup: 2 } as const;

/** The names Discord gives to the permissions commands require, by their bit. */
const PermissionNames: Record<number, string> = {
	0: 'Create Invite',
	1: 'Kick Members',
	2: 'Ban Members',
	3: 'Administrator',
	4: 'Manage Channels',
	5: 'Manage Server',
	6: 'Add Reactions',
	7: 'View Audit Log',
	8: 'Priority Speaker',
	9: 'Video',
	10: 'View Channels',
	11: 'Send Messages',
	12: 'Send Text-to-Speech Messages',
	13: 'Manage Messages',
	14: 'Embed Links',
	15: 'Attach Files',
	16: 'Read Message History',
	17: 'Mention Everyone',
	18: 'Use External Emoji',
	19: 'View Server Insights',
	20: 'Connect',
	21: 'Speak',
	22: 'Mute Members',
	23: 'Deafen Members',
	24: 'Move Members',
	25: 'Use Voice Activity',
	26: 'Change Nickname',
	27: 'Manage Nicknames',
	28: 'Manage Roles',
	29: 'Manage Webhooks',
	30: 'Manage Expressions',
	31: 'Use Application Commands',
	32: 'Request to Speak',
	33: 'Manage Events',
	34: 'Manage Threads',
	35: 'Create Public Threads',
	36: 'Create Private Threads',
	37: 'Use External Stickers',
	38: 'Send Messages in Threads',
	39: 'Use Activities',
	40: 'Timeout Members',
	41: 'View Server Subscription Insights',
	42: 'Use Soundboard',
	43: 'Create Expressions',
	44: 'Create Events',
	45: 'Use External Sounds',
	46: 'Send Voice Messages',
	48: 'Set Voice Channel Status',
	49: 'Create Polls',
	50: 'Use External Apps',
	51: 'Pin Messages',
	52: 'Bypass Slowmode'
};

// The texts come from translators, so links can only lead to websites, and images are left out. HTML is read as text, since
// only escaping the tags is not enough: after some of them, such as `<kbd>`, Marked does not escape what follows.
const markdown = new Marked({
	async: false,
	breaks: true,
	gfm: true,
	walkTokens(token) {
		if (token.type === 'link' && !/^https?:\/\//i.test(token.href)) token.href = '#';
	},
	tokenizer: { html: () => undefined, tag: () => undefined },
	renderer: { html: ({ text }) => escapeHtml(text), image: ({ text }) => escapeHtml(text) }
});

const PublicApi = 'https://api.skyra.pw';

const CacheDuration = 10 * 60 * 1000;
/** How long to wait before asking the API again when it fails. */
const RetryDelay = 30 * 1000;

let cached: { categories: CommandCategory[]; expires: number } | null = null;
let pending: Promise<CommandCategory[]> | null = null;
/** When the API can be asked again after a failure. */
let retryAt = 0;

/**
 * Gets Skyra's commands, grouped by category.
 *
 * The API allows 2 requests every 2 seconds per address, and all of the visitors share the website's, so this keeps the
 * result for a while. After that, visitors still get the last result while a new one is on its way, so nobody waits for the
 * API but the first one.
 *
 * @returns The commands, or `null` if the API failed a moment ago and there is nothing to show meanwhile.
 */
export async function getCommands(): Promise<CommandCategory[] | null> {
	const canRefresh = pending !== null || retryAt <= Date.now();
	if (!cached) return canRefresh ? refreshCommands() : null;

	if (cached.expires <= Date.now() && canRefresh && !pending) {
		refreshCommands().catch((error) => console.error('Failed to refresh the commands:', error));
	}
	return cached.categories;
}

function refreshCommands() {
	pending ??= fetchCommands()
		.then((categories) => {
			cached = { categories, expires: Date.now() + CacheDuration };
			return categories;
		})
		.catch((error) => {
			retryAt = Date.now() + RetryDelay;
			throw error;
		})
		.finally(() => (pending = null));
	return pending;
}

async function fetchCommands(): Promise<CommandCategory[]> {
	const response = await fetch(new URL('/commands', SKYRA_API_URL ?? PublicApi), { signal: AbortSignal.timeout(5000) });
	if (!response.ok) throw new Error(`Skyra's API replied to /commands with ${response.status}`);

	const categories = new Map<string, Command[]>();
	for (const command of (await response.json()) as ApiCommand[]) {
		try {
			if (command.slashName === null) continue;

			const commands = categories.get(command.category) ?? [];
			commands.push(transformCommand(command));
			categories.set(command.category, commands);
		} catch (error) {
			console.error('Failed to read a command:', command, error);
		}
	}

	return [...categories]
		.map(([name, commands]) => ({ name, commands: commands.sort((a, b) => a.name.localeCompare(b.name)) }))
		.sort((a, b) => a.name.localeCompare(b.name));
}

function transformCommand(command: ApiCommand): Command {
	const { extendedHelp: help, slashName, slashOptions } = command;
	const { extendedHelp: about, reminder } = command.slashHelp ?? help ?? {};
	const details: Command['details'] = [];
	if (about) details.push({ title: 'About', html: renderMarkdown(join(about)) });
	if (slashName && slashOptions) {
		details.push(...renderSlashOptions(`/${slashName}`, slashOptions));
	} else {
		// Older versions of the API only describe the message command. Its usages and examples would be misleading, so they are left out.
		if (help?.explainedUsage?.length) details.push({ title: 'Options', html: renderMarkdown(renderList(help.explainedUsage)) });
		if (help?.possibleFormats?.length) details.push({ title: 'Formats', html: renderMarkdown(renderList(help.possibleFormats)) });
	}
	if (reminder) details.push({ title: 'Keep in mind', html: renderMarkdown(join(reminder)) });

	return {
		name: slashName ? `/${slashName}` : command.name,
		description: command.slashDescription ?? command.description,
		access: getAccess(command),
		details
	};
}

/** Gets who can use a command by default. Servers can change it for slash commands. */
function getAccess({ slashName, slashPermissions, permissionLevel }: ApiCommand): string | null {
	if (slashName && slashPermissions !== undefined) {
		if (slashPermissions === null) return null;

		let permissions = BigInt(slashPermissions);
		// Discord leaves commands that ask for no permission at all to administrators:
		if (permissions === 0n) return 'Administrators';

		const names: string[] = [];
		for (const [key, name] of Object.entries(PermissionNames)) {
			const bit = 1n << BigInt(key);
			if ((permissions & bit) === 0n) continue;
			names.push(name);
			permissions &= ~bit;
		}

		// Discord adds permissions from time to time:
		if (permissions !== 0n) names.push(names.length ? 'and others' : 'Other permissions');
		return names.join(', ');
	}
	return permissionLevel >= 6 ? 'Administrators' : permissionLevel >= 5 ? 'Moderators' : null;
}

/** Makes a section for the options, or one for each subcommand if there are any. */
function renderSlashOptions(name: string, options: readonly SlashOption[]): Command['details'] {
	const subcommands = options.filter((option) => option.type === OptionType.Subcommand || option.type === OptionType.SubcommandGroup);
	if (subcommands.length) {
		return subcommands.flatMap((option) => {
			const path = `${name} ${option.name}`;
			if (option.type === OptionType.SubcommandGroup) return renderSlashOptions(path, option.options ?? []);
			return { title: path, html: `<p>${escapeHtml(option.description)}</p>${renderOptionList(option.options ?? [])}` };
		});
	}
	return options.length ? [{ title: 'Options', html: renderOptionList(options) }] : [];
}

function renderOptionList(options: readonly SlashOption[]): string {
	if (!options.length) return '';

	const items = options.map(({ name, description, required, choices }) => {
		const optional = required ? '' : ' (optional)';
		const list = choices?.length ? `<br>Choices: ${escapeHtml(choices.join(', '))}` : '';
		return `<li><strong>${escapeHtml(name)}</strong>${optional}: ${escapeHtml(description)}${list}</li>`;
	});
	return `<ul>${items.join('')}</ul>`;
}

function join(text: string | string[]) {
	return Array.isArray(text) ? text.join('\n') : text;
}

function renderList(entries: [string, string | string[]][]) {
	return entries.map(([name, text]) => `- **${name}**: ${join(text).replaceAll(/\s*\n\s*/g, ' ')}`).join('\n');
}

function renderMarkdown(text: string): string {
	// Custom emojis, such as `<:name:id>`, become `:name:`:
	return markdown.parse(text.replaceAll(/<a?:(\w{2,32}):\d{17,21}>/g, ':$1:'), { async: false });
}

function escapeHtml(text: string) {
	return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
