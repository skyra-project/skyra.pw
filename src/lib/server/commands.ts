import { SKYRA_API_URL } from '$app/env/private';
import { Marked } from 'marked';

export interface Command {
	name: string;
	description: string;
	/** The access the command requires by default, or `null` if everyone can use it. */
	access: 'Moderators' | 'Administrators' | null;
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
	permissionLevel: number;
}

// The texts come from translators, so HTML is escaped, links can only lead to websites, and images are left out:
const markdown = new Marked({
	async: false,
	breaks: true,
	gfm: true,
	walkTokens(token) {
		if (token.type === 'link' && !/^https?:\/\//i.test(token.href)) token.href = '#';
	},
	renderer: { html: ({ text }) => escapeHtml(text), image: ({ text }) => escapeHtml(text) }
});

const CacheDuration = 10 * 60 * 1000;

let cached: { categories: CommandCategory[]; expires: number } | null = null;
let pending: Promise<CommandCategory[]> | null = null;

/**
 * Gets Skyra's commands, grouped by category.
 *
 * The API allows 2 requests every 2 seconds per address, and all of the visitors share the website's, so this keeps the
 * result for a while. If the API fails, the last result is used, no matter its age.
 */
export async function getCommands(): Promise<CommandCategory[]> {
	if (cached && cached.expires > Date.now()) return cached.categories;

	pending ??= fetchCommands().finally(() => (pending = null));
	try {
		const categories = await pending;
		cached = { categories, expires: Date.now() + CacheDuration };
		return categories;
	} catch (error) {
		if (cached) return cached.categories;
		throw error;
	}
}

async function fetchCommands(): Promise<CommandCategory[]> {
	const response = await fetch(new URL('/commands', SKYRA_API_URL), { signal: AbortSignal.timeout(5000) });
	if (!response.ok) throw new Error(`Skyra's API replied to /commands with ${response.status}`);

	const categories = new Map<string, Command[]>();
	for (const command of (await response.json()) as ApiCommand[]) {
		if (command.slashName === null) continue;

		const commands = categories.get(command.category) ?? [];
		commands.push(transformCommand(command));
		categories.set(command.category, commands);
	}

	return [...categories]
		.map(([name, commands]) => ({ name, commands: commands.sort((a, b) => a.name.localeCompare(b.name)) }))
		.sort((a, b) => a.name.localeCompare(b.name));
}

function transformCommand(command: ApiCommand): Command {
	const help = command.extendedHelp;
	const details: Command['details'] = [];
	// The API's usages and examples are left out because they are written for message commands.
	if (help?.extendedHelp) details.push({ title: 'About', html: renderMarkdown(join(help.extendedHelp)) });
	if (help?.explainedUsage?.length) details.push({ title: 'Options', html: renderMarkdown(renderList(help.explainedUsage)) });
	if (help?.possibleFormats?.length) details.push({ title: 'Formats', html: renderMarkdown(renderList(help.possibleFormats)) });
	if (help?.reminder) details.push({ title: 'Keep in mind', html: renderMarkdown(join(help.reminder)) });

	return {
		name: command.slashName ? `/${command.slashName}` : command.name,
		description: command.description,
		access: command.permissionLevel >= 6 ? 'Administrators' : command.permissionLevel >= 5 ? 'Moderators' : null,
		details
	};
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
