import type { CommandPermissionChange, CommandPermissionProposal, CommandPermissionsPreview, CommandPermissionsResult } from '@config/types/ApiData';
import { useGuildDataContext } from '@contexts/Settings/GuildDataContext';
import { useGuildSettingsChangesContext } from '@contexts/Settings/GuildSettingsChangesContext';
import Section from '@layout/Settings/Section';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Divider, MenuItem, TextField, Typography } from '@mui/material';
import Loading from '@presentational/Loading';
import { requestCommandPermissions, takeCommandPermissions } from '@utils/commandPermissions';
import { FetchMethods } from '@utils/constants';
import { apiFetch } from '@utils/util';
import { Fragment, memo, useCallback, useEffect, useState, type FC } from 'react';

type Choice = 'keep' | 'allow' | 'deny';

/** What the user chose, which is kept outside of the page as saving the settings loads it again. */
export interface CommandPermissionChoices {
	choices: Record<string, Choice>;
	/** What they sent to Discord, until there is a preview to get the choices from. */
	changes?: CommandPermissionChange[];
}

interface CommandPermissionsSettingsProps {
	guildId: string;
	saved: CommandPermissionChoices;
	setSaved: (update: (saved: CommandPermissionChoices) => CommandPermissionChoices) => void;
}

const getKey = (proposal: Pick<CommandPermissionProposal, 'command' | 'id'>) => `${proposal.command}:${proposal.id}`;

/**
 * Gets the choices the user already made, as the ones left may not be the default. Whatever they didn't send stays that way,
 * and if somebody changed the command since then, they only get back what is still the same as in Skyra.
 */
const restoreChoices = (proposals: CommandPermissionProposal[], changes: CommandPermissionChange[]): Record<string, Choice> => {
	const changesByKey = new Map(changes.map((change) => [getKey(change), change]));
	return Object.fromEntries(
		proposals.flatMap((proposal): [string, Choice][] => {
			const key = getKey(proposal);
			const change = changesByKey.get(key);
			if (change?.version === proposal.version) return [[key, change.permission ? 'allow' : 'deny']];
			return change && change.permission === proposal.permission ? [] : [[key, 'keep']];
		})
	);
};

const getErrorText = (status: number | undefined) => {
	switch (status) {
		case 403:
			return "Discord didn't confirm the extra permission. Make sure to use the same account you're signed in with here, and try again.";
		case 429:
			return "You're going a little too fast. Wait a minute and try again.";
		default:
			return "Something went wrong talking to Skyra's server. Try again later, or ask in the support server.";
	}
};

const FailedStatusTexts: Record<Exclude<CommandPermissionsResult['status'], 'applied'>, string> = {
	outdated:
		'Somebody changed these in Discord, or your permissions in Skyra, while you were here, so they were left alone. Check them below and apply again:',
	full: 'These would have more than 100 permissions in Discord, which is the most it allows:',
	rejected: "Discord didn't let you change these. This can happen when a role is above yours:",
	failed: 'Discord stopped answering, so these may not have changed. Check them below and apply again:'
};

const CommandPermissionsSettings: FC<CommandPermissionsSettingsProps> = ({ guildId, saved, setSaved }) => {
	const { guildData } = useGuildDataContext();
	const { guildSettingsChanges } = useGuildSettingsChangesContext();
	// Undoing the last change leaves an empty object:
	const hasUnsavedSettings = Object.keys(guildSettingsChanges ?? {}).length > 0;
	const { choices } = saved;

	const [loading, setLoading] = useState(true);
	const [preview, setPreview] = useState<CommandPermissionsPreview | null>(null);
	const [results, setResults] = useState<CommandPermissionsResult[]>([]);
	const [error, setError] = useState<string | null>(null);
	const [previewError, setPreviewError] = useState<string | null>(null);
	const [isStorageFull, setIsStorageFull] = useState(false);

	const load = useCallback(async () => {
		setLoading(true);

		const pending = takeCommandPermissions(guildId);
		try {
			if (pending?.code) {
				setResults(
					await apiFetch<CommandPermissionsResult[]>(`/guilds/${guildId}/command-permissions`, {
						method: FetchMethods.Post,
						body: JSON.stringify({ code: pending.code, changes: pending.changes })
					})
				);
			} else if (pending) {
				setError('You cancelled in Discord, so nothing was changed. Your choices are still below.');
			}
		} catch (err) {
			const { status } = err as Response;
			// Any other error can come after some of the changes were already made:
			const isUnchanged = status === 403 || status === 429;
			setError(isUnchanged ? getErrorText(status) : `${getErrorText(status)} Some changes may have been made, the ones left are below.`);
		}

		try {
			const preview = await apiFetch<CommandPermissionsPreview>(`/guilds/${guildId}/command-permissions`);
			setPreview(preview);
			setPreviewError(null);
			setSaved((saved) => {
				const changes = pending?.changes ?? saved.changes;
				return changes ? { choices: restoreChoices(preview.proposals, changes) } : saved;
			});
		} catch (err) {
			setPreviewError(getErrorText((err as Response).status));
			if (pending) setSaved(() => ({ choices: {}, changes: pending.changes }));
		}

		setLoading(false);
	}, [guildId, setSaved]);

	useEffect(() => {
		// The preview comes from the saved settings, so it has to load again once they change:
		void load();
	}, [load, hasUnsavedSettings]);

	const getCommandName = (id: string) => preview?.commands.find((command) => command.id === id)?.name ?? id;
	const getRoleName = (id: string) => {
		const name = guildData.roles.find((role) => role.id === id)?.name ?? id;
		return name.startsWith('@') ? name : `@${name}`;
	};
	const getTargetName = ({ id, type }: CommandPermissionProposal) =>
		type === 1 ? getRoleName(id) : preview?.users.find((user) => user.id === id)?.name ?? id;

	const proposals = preview?.proposals ?? [];
	const proposalsByKey = new Map(proposals.map((proposal) => [getKey(proposal), proposal]));

	const getChoice = (proposal: CommandPermissionProposal): Choice => {
		const choice = choices[getKey(proposal)];
		if (choice) return choice;
		if (needsDecision(proposal)) return 'keep';
		return proposal.permission ? 'allow' : 'deny';
	};

	const isKept = (command: string, id: string) => {
		const proposal = proposalsByKey.get(getKey({ command, id }));
		return !proposal || getChoice(proposal) === 'keep';
	};

	/** Gets who would be let in, except for the users who are getting their own permission, as it wins over their roles'. */
	const getDenied = ({ command, denied }: CommandPermissionProposal) =>
		denied.filter((id) => proposalsByKey.get(getKey({ command, id }))?.type !== 2 || isKept(command, id));

	/** Gets who would lose the command, except for those who are getting their own permission. */
	const getDependents = ({ command, dependents }: CommandPermissionProposal) => dependents.filter((id) => isKept(command, id));

	/** Whether or not the change is for the user to decide, as it isn't clear which side is right. */
	const needsDecision = (proposal: CommandPermissionProposal): boolean =>
		proposal.permission === null ||
		proposal.replaces !== null ||
		proposal.conflict !== null ||
		// A denial waits for the permissions that make up for it, or it'd take the command from members who have it in Skyra:
		(proposal.permission ? getDenied(proposal) : getDependents(proposal)).length > 0;

	/** Gets what to explain about a proposal, or about a group of them that only differ in their command. */
	const getReasons = (proposal: CommandPermissionProposal, entries = [proposal]) => {
		const { allowed, conflict, current, id, permission, replaces, subcommands } = proposal;
		const denied = getDenied(proposal);
		const dependents = getDependents(proposal);
		const replacedCommand = preview?.commands.find((command) => command.id === proposal.command)?.replaces;
		const target = getTargetName(proposal);
		const wanted = permission ? 'allows' : 'denies';
		const reasons: string[] = [];

		if (replaces) {
			reasons.push(
				`Skyra ${wanted} ${replaces}. This command takes its place now that mutes are timeouts, but it has no permission of its own.`
			);
		}

		if (subcommands) {
			const list = (value: boolean | null) =>
				subcommands
					.filter((subcommand) => subcommand.permission === value)
					.map((subcommand) => subcommand.name)
					.join(', ');
			const parts = [
				list(true) && `allows ${list(true)}`,
				list(false) && `denies ${list(false)}`,
				list(null) && `says nothing about ${list(null)}`
			];
			reasons.push(`Skyra ${parts.filter(Boolean).join(', ')}. Discord has a single permission for the whole command.`);
		} else if (conflict === 'command' && current !== null) {
			reasons.push(`Skyra ${wanted} it, but Discord ${current ? 'allows' : 'denies'} it.`);
		} else if (conflict === 'command') {
			reasons.push(`Skyra ${wanted} it, but someone set this command up differently in Discord for everyone or for a role they have.`);
		} else if (conflict === 'application') {
			reasons.push(`Skyra allows it, but in Discord ${target} can't use any of Skyra's commands. Allowing it makes an exception.`);
		}

		const getNames = (ids: string[]) => ids.map((id) => preview?.users.find((user) => user.id === id)?.name ?? getRoleName(id)).join(', ');
		// What only applies to the opposite of what Skyra says is shown once the user picks it:
		if (denied.length > 0 && (permission !== false || entries.some((entry) => getChoice(entry) === 'allow'))) {
			reasons.push(
				`${replacedCommand ? `This or ${replacedCommand}` : 'Some or all of it'} is denied to ${getNames(
					denied
				)}. If you allow it, those who also have ${target} will be able to use it, because this permission wins in Discord.`
			);
		}
		if (allowed.length > 0 && (permission !== true || entries.some((entry) => getChoice(entry) === 'deny'))) {
			reasons.push(
				`If you deny it, members who also have ${getNames(
					allowed
				)} will still be able to use it, because in Discord one allowed role is enough.`
			);
		}

		if (dependents.length > 0 && (permission === false || entries.some((entry) => getChoice(entry) === 'deny'))) {
			const who = id === guildId ? 'they' : `those who also have ${target}`;
			reasons.push(`Skyra allows it to ${getNames(dependents)}. If you deny it here without allowing it to them, ${who} will lose it.`);
		}

		return reasons;
	};

	/** Renders a choice, which applies to all of the proposals. They must have the same target and current permission. */
	const renderChoice = (title: string, reasons: string[], entries: CommandPermissionProposal[]) => {
		const [{ current, id }] = entries;
		const label = entries.length === 1 ? `${getCommandName(entries[0].command)} for ${getTargetName(entries[0])}` : title;
		const choice = getChoice(entries[0]);
		const value = entries.every((entry) => getChoice(entry) === choice) ? choice : '';
		return (
			<Box
				sx={{
					display: 'flex',
					flexDirection: { xs: 'column', sm: 'row' },
					justifyContent: 'space-between',
					alignItems: { xs: 'stretch', sm: 'center' },
					gap: 2,
					py: 1.5
				}}
			>
				<Box>
					<Typography variant="body1">{title}</Typography>
					{reasons.map((reason) => (
						<Typography key={reason} variant="body2" color="textSecondary">
							{reason}
						</Typography>
					))}
				</Box>
				<TextField
					select
					size="small"
					value={value}
					onChange={(event) =>
						setSaved(({ choices }) => ({
							choices: { ...choices, ...Object.fromEntries(entries.map((entry) => [getKey(entry), event.target.value as Choice])) }
						}))
					}
					SelectProps={{ displayEmpty: true }}
					inputProps={{ 'aria-label': label }}
					sx={{ minWidth: 220, flexShrink: 0 }}
				>
					{value === '' && (
						<MenuItem value="" disabled>
							Different for each
						</MenuItem>
					)}
					<MenuItem value="keep">{current === null ? "Don't change" : `Keep ${current ? 'allowed' : 'denied'}`}</MenuItem>
					{current !== true && id !== guildId && <MenuItem value="allow">Allow</MenuItem>}
					{current !== false && <MenuItem value="deny">Deny</MenuItem>}
				</TextField>
			</Box>
		);
	};

	const renderCommands = (entries: CommandPermissionProposal[], getEntryReasons: (entry: CommandPermissionProposal) => string[]) =>
		entries.map((entry, index) => (
			<Fragment key={getKey(entry)}>
				{index > 0 && <Divider />}
				{renderChoice(getCommandName(entry.command), getEntryReasons(entry), [entry])}
			</Fragment>
		));

	const renderConflict = (entries: CommandPermissionProposal[]) => {
		const [entry] = entries;
		const target = getTargetName(entry);
		if (entries.length === 1) return renderChoice(`${getCommandName(entry.command)} for ${target}`, getReasons(entry), entries);

		return (
			<>
				{renderChoice(`${entries.length} commands for ${target}`, getReasons(entry, entries), entries)}
				<Accordion TransitionProps={{ unmountOnExit: true }} sx={{ mb: 1.5 }}>
					<AccordionSummary expandIcon={<ExpandMoreIcon />}>
						<Typography variant="body2">{entries.map(({ command }) => getCommandName(command)).join(', ')}</Typography>
					</AccordionSummary>
					<AccordionDetails>{renderCommands(entries, () => [])}</AccordionDetails>
				</Accordion>
			</>
		);
	};

	const decisions = proposals.filter(needsDecision);
	// The same reason can apply to most commands, such as when a role can't use any of them, so it's asked once:
	const conflicts = new Map<string, CommandPermissionProposal[]>();
	for (const proposal of decisions) {
		const { id, current, permission, replaces, conflict, subcommands, allowed } = proposal;
		const key = JSON.stringify([id, current, permission, replaces, conflict, subcommands, allowed, getDenied(proposal), getDependents(proposal)]);
		conflicts.set(key, [...(conflicts.get(key) ?? []), proposal]);
	}

	const groups = new Map<string, CommandPermissionProposal[]>();
	for (const proposal of proposals) {
		if (needsDecision(proposal)) continue;
		groups.set(proposal.id, [...(groups.get(proposal.id) ?? []), proposal]);
	}

	const changes = proposals.flatMap((proposal): CommandPermissionChange[] => {
		const choice = getChoice(proposal);
		if (choice === 'keep') return [];
		const { command, id, type, version } = proposal;
		return [{ command, id, type, version, permission: choice === 'allow' }];
	});

	const undecided = decisions.filter((proposal) => getChoice(proposal) === 'keep').length;
	const opened = proposals.filter((proposal) => getChoice(proposal) === 'allow' && getDenied(proposal).length > 0).length;
	const closed = proposals.filter((proposal) => getChoice(proposal) === 'deny' && getDependents(proposal).length > 0).length;
	const applied = results.filter((result) => result.status === 'applied').length;
	const isDenyingAny = changes.some((change) => !change.permission);

	return (
		<>
			<Loading loading={loading} />
			<Section title="Migrate Permissions">
				<Typography variant="subtitle2" color="textPrimary">
					Discord now decides who can use each of Skyra&apos;s slash commands. This page copies your administrator roles, moderator roles,
					and permission nodes from Skyra to Discord. Nothing changes until you confirm, and what you already set in Discord is kept.
				</Typography>
				<Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 3 }}>
					{error && <Alert severity="error">{error}</Alert>}
					{previewError && previewError !== error && <Alert severity="error">{previewError}</Alert>}
					{applied > 0 && (
						<Alert severity="success">
							{applied === 1 ? '1 command was updated in Discord.' : `${applied} commands were updated in Discord.`}
						</Alert>
					)}
					{(['outdated', 'full', 'rejected', 'failed'] as const).map((status) => {
						const failed = results.filter((result) => result.status === status);
						return (
							failed.length > 0 && (
								<Alert key={status} severity="warning">
									{FailedStatusTexts[status]} {failed.map((result) => getCommandName(result.command)).join(', ')}.
								</Alert>
							)
						);
					})}
					{results.length > 0 && (
						<Alert severity="info">
							Discord ended your sign-in to this site when Skyra gave the extra permission back. You can keep using this page, but
							you&apos;ll soon have to sign in again.
						</Alert>
					)}
					{preview && preview.missingPermissions.length > 0 && (
						<Alert severity="warning">
							Discord only lets members with both Manage Server and Manage Roles change this. You can look, but someone with those
							permissions has to apply it.
						</Alert>
					)}
					{preview && proposals.length === 0 && preview.oversized.length === 0 && (
						<Alert severity="success">
							{preview.unchanged > 0
								? "There's nothing left to copy, Discord already has everything from Skyra."
								: "There's nothing to copy, this server doesn't have administrator roles, moderator roles, or permission nodes in Skyra."}
						</Alert>
					)}
					{preview && !preview.hasModeratorRoles && (
						<Alert severity="info">
							This server has no moderator roles in Skyra, so everyone with Ban Members could use the moderation commands. In Discord,
							each command asks for its own permission instead, such as Timeout Members for /warn. If your moderators don&apos;t have
							it, allow their role in Server Settings, Integrations, Skyra.
						</Alert>
					)}
					{preview && (preview.hasModeratorRoles || preview.hasAdministratorRoles) && (
						<Alert severity="info">
							With message commands, only members with your moderator and administrator roles could use the moderation and
							administration ones. In Discord, anyone with the permission a command asks for can use it too, such as Ban Members for
							/ban. To stop that, deny the command to @everyone in Server Settings, Integrations, Skyra after applying these changes.
						</Alert>
					)}
					{preview && preview.absentUsers.length > 0 && (
						<Alert severity="warning">
							These users have permission nodes but aren&apos;t in the server, so they were left out: {preview.absentUsers.join(', ')}.
							If they come back, nothing they were denied in Skyra will be denied in Discord until you apply it here.
						</Alert>
					)}
					{preview && !preview.hasAdministratorRoles && isDenyingAny && (
						<Alert severity="info">
							This server has no administrator roles in Skyra, so its denials never applied to members with Manage Server. In Discord
							they do, except for members with Administrator.
						</Alert>
					)}
					{preview && preview.oversized.length > 0 && (
						<Alert severity="warning">
							These would have more than 100 permissions in Discord, which is the most it allows, so they were left out:{' '}
							{preview.oversized.join(', ')}. You can set them up in Server Settings, Integrations, Skyra.
						</Alert>
					)}
					{preview && preview.disabled.length > 0 && (
						<Alert severity="info">
							These commands are disabled in Skyra: {preview.disabled.join(', ')}. Discord can&apos;t disable a command, but you can
							deny it to @everyone in Server Settings, Integrations, Skyra.
						</Alert>
					)}
				</Box>
			</Section>

			{decisions.length > 0 && (
				<Section title="Conflicts" sx={{ mt: 3 }}>
					<Typography variant="subtitle2" color="textPrimary">
						These can&apos;t be copied exactly, or don&apos;t match what Discord has. They stay as they are in Discord unless you change
						them here.
					</Typography>
					<Box mt={1}>
						{[...conflicts].map(([key, entries], index) => (
							<Fragment key={key}>
								{index > 0 && <Divider />}
								{renderConflict(entries)}
							</Fragment>
						))}
					</Box>
				</Section>
			)}

			{groups.size > 0 && (
				<Section title="Changes" sx={{ mt: 3 }}>
					{[...groups].map(([id, entries]) => {
						const allowed = entries.filter((entry) => getChoice(entry) === 'allow').length;
						const denied = entries.filter((entry) => getChoice(entry) === 'deny').length;
						return (
							<Accordion key={id} TransitionProps={{ unmountOnExit: true }}>
								<AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`${id}-content`} id={`${id}-header`}>
									<Typography variant="body1" sx={{ flexGrow: 1 }}>
										{getTargetName(entries[0])}
									</Typography>
									<Typography variant="body2" color="textSecondary" sx={{ mr: 2 }}>
										{[allowed > 0 && `${allowed} allowed`, denied > 0 && `${denied} denied`].filter(Boolean).join(', ') ||
											'No changes'}
									</Typography>
								</AccordionSummary>
								<AccordionDetails>{renderCommands(entries, (entry) => getReasons(entry))}</AccordionDetails>
							</Accordion>
						);
					})}
				</Section>
			)}

			{preview && proposals.length > 0 && (
				<Box sx={{ mt: 2 }}>
					<Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
						{undecided > 0 && (
							<Alert severity="info">
								{undecided === 1 ? '1 permission' : `${undecided} permissions`} under Conflicts will stay as in Discord. Choose Allow
								or Deny to change that.
							</Alert>
						)}
						{opened > 0 && (
							<Alert severity="warning">
								{opened === 1 ? '1 of your choices lets' : `${opened} of your choices let`} in members who are denied that command
								some other way.
							</Alert>
						)}
						{closed > 0 && (
							<Alert severity="warning">
								{closed === 1 ? '1 of your choices takes' : `${closed} of your choices take`} a command from members who are allowed
								to use it in Skyra.
							</Alert>
						)}
						{hasUnsavedSettings && (
							<Alert severity="warning">
								You have settings that aren&apos;t saved. Save or reset them first, as they aren&apos;t part of these changes and
								going to Discord would lose them.
							</Alert>
						)}
						{isStorageFull && (
							<Alert severity="error">
								Your browser couldn&apos;t keep your choices for when you come back from Discord, so nothing was changed. Free up some
								space or allow this site to store data, and try again.
							</Alert>
						)}
					</Box>
					<Button
						color="primary"
						variant="contained"
						disabled={loading || hasUnsavedSettings || changes.length === 0 || preview.missingPermissions.length > 0}
						onClick={() => setIsStorageFull(!requestCommandPermissions(guildId, changes))}
					>
						{changes.length === 1 ? 'Apply 1 change in Discord' : `Apply ${changes.length} changes in Discord`}
					</Button>
					<Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
						Discord will ask you to let Skyra edit command permissions. Skyra uses that once, for these changes, and gives it back right
						after. Discord then ends your sign-in to this site, so you&apos;ll have to sign in again.
					</Typography>
				</Box>
			)}
		</>
	);
};

export default memo(CommandPermissionsSettings);
