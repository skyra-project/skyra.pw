import type { CommandPermissionChange, CommandPermissionProposal, CommandPermissionsPreview, CommandPermissionsResult } from '@config/types/ApiData';
import { useGuildDataContext } from '@contexts/Settings/GuildDataContext';
import Section from '@layout/Settings/Section';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Divider, MenuItem, TextField, Typography } from '@mui/material';
import Loading from '@presentational/Loading';
import { requestCommandPermissions, takeCommandPermissions } from '@utils/commandPermissions';
import { FetchMethods } from '@utils/constants';
import { apiFetch } from '@utils/util';
import { Fragment, memo, useCallback, useEffect, useState, type FC } from 'react';

interface CommandPermissionsSettingsProps {
	guildId: string;
}

type Choice = 'keep' | 'allow' | 'deny';

const getKey = (proposal: CommandPermissionProposal) => `${proposal.command}:${proposal.id}`;

/** Whether or not the change is for the user to decide, as it isn't clear which side is right. */
const needsDecision = (proposal: CommandPermissionProposal) => proposal.permission === null || proposal.conflict !== null;

const getDefaultChoice = (proposal: CommandPermissionProposal): Choice => {
	if (needsDecision(proposal)) return 'keep';
	return proposal.permission ? 'allow' : 'deny';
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
	outdated: 'Somebody changed these in Discord while you were here, so they were left alone. Check them below and apply again:',
	full: 'These would have more than 100 permissions in Discord, which is the most it allows:',
	rejected: "Discord didn't let you change these. This can happen when a role is above yours:"
};

const CommandPermissionsSettings: FC<CommandPermissionsSettingsProps> = ({ guildId }) => {
	const { guildData } = useGuildDataContext();

	const [loading, setLoading] = useState(true);
	const [preview, setPreview] = useState<CommandPermissionsPreview | null>(null);
	const [choices, setChoices] = useState<Record<string, Choice>>({});
	const [results, setResults] = useState<CommandPermissionsResult[]>([]);
	const [error, setError] = useState<string | null>(null);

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
				setError('You cancelled in Discord, so nothing was changed.');
			}
		} catch (err) {
			setError(getErrorText((err as Response).status));
		}

		try {
			setPreview(await apiFetch<CommandPermissionsPreview>(`/guilds/${guildId}/command-permissions`));
		} catch (err) {
			setError(getErrorText((err as Response).status));
		}

		setLoading(false);
	}, [guildId]);

	useEffect(() => {
		void load();
	}, [load]);

	const getCommandName = (id: string) => preview?.commands.find((command) => command.id === id)?.name ?? id;
	const getRoleName = (id: string) => {
		const name = guildData.roles.find((role) => role.id === id)?.name ?? id;
		return name.startsWith('@') ? name : `@${name}`;
	};
	const getTargetName = ({ id, type }: CommandPermissionProposal) =>
		type === 1 ? getRoleName(id) : preview?.users.find((user) => user.id === id)?.name ?? id;

	const getChoice = (proposal: CommandPermissionProposal) => choices[getKey(proposal)] ?? getDefaultChoice(proposal);

	const getReasons = (proposal: CommandPermissionProposal) => {
		const { conflict, current, overlaps, permission, subcommands } = proposal;
		const target = getTargetName(proposal);
		const wanted = permission ? 'allows' : 'denies';
		const reasons: string[] = [];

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

		if (overlaps.length > 0) {
			const roles = overlaps.map(getRoleName).join(', ');
			reasons.push(
				permission
					? `This command is denied to ${roles}. Members who also have ${target} will be able to use it.`
					: `Members who also have ${roles} will still be able to use it, because in Discord one allowed role is enough.`
			);
		}

		return reasons;
	};

	const renderProposal = (proposal: CommandPermissionProposal, showTarget: boolean) => {
		const name = getCommandName(proposal.command);
		const target = getTargetName(proposal);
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
					<Typography variant="body1">{showTarget ? `${name} for ${target}` : name}</Typography>
					{getReasons(proposal).map((reason) => (
						<Typography key={reason} variant="body2" color="textSecondary">
							{reason}
						</Typography>
					))}
				</Box>
				<TextField
					select
					size="small"
					value={getChoice(proposal)}
					onChange={(event) => setChoices({ ...choices, [getKey(proposal)]: event.target.value as Choice })}
					inputProps={{ 'aria-label': `${name} for ${target}` }}
					sx={{ minWidth: 220, flexShrink: 0 }}
				>
					<MenuItem value="keep">{proposal.current === null ? "Don't change" : `Keep ${proposal.current ? 'allowed' : 'denied'}`}</MenuItem>
					{proposal.current !== true && proposal.id !== guildId && <MenuItem value="allow">Allow</MenuItem>}
					{proposal.current !== false && <MenuItem value="deny">Deny</MenuItem>}
				</TextField>
			</Box>
		);
	};

	const renderProposals = (proposals: CommandPermissionProposal[], showTarget: boolean) =>
		proposals.map((proposal, index) => (
			<Fragment key={getKey(proposal)}>
				{index > 0 && <Divider />}
				{renderProposal(proposal, showTarget)}
			</Fragment>
		));

	const proposals = preview?.proposals ?? [];
	const decisions = proposals.filter(needsDecision);
	const groups = new Map<string, CommandPermissionProposal[]>();
	for (const proposal of proposals) {
		if (needsDecision(proposal)) continue;
		groups.set(proposal.id, [...(groups.get(proposal.id) ?? []), proposal]);
	}

	const changes = proposals.flatMap((proposal): CommandPermissionChange[] => {
		const choice = getChoice(proposal);
		if (choice === 'keep') return [];
		const { command, id, type, current } = proposal;
		return [{ command, id, type, current, permission: choice === 'allow' }];
	});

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
					{applied > 0 && (
						<Alert severity="success">
							{applied === 1 ? '1 command was updated in Discord.' : `${applied} commands were updated in Discord.`}
						</Alert>
					)}
					{(['outdated', 'full', 'rejected'] as const).map((status) => {
						const failed = results.filter((result) => result.status === status);
						return (
							failed.length > 0 && (
								<Alert key={status} severity="warning">
									{FailedStatusTexts[status]} {failed.map((result) => getCommandName(result.command)).join(', ')}.
								</Alert>
							)
						);
					})}
					{preview && preview.missingPermissions.length > 0 && (
						<Alert severity="warning">
							Discord only lets members with both Manage Server and Manage Roles change this. You can look, but someone with those
							permissions has to apply it.
						</Alert>
					)}
					{preview && proposals.length === 0 && (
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
					{preview && !preview.hasAdministratorRoles && isDenyingAny && (
						<Alert severity="info">
							This server has no administrator roles in Skyra, so its denials never applied to members with Manage Server. In Discord
							they do, except for members with Administrator.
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
						Skyra and Discord don&apos;t agree on these. They stay as they are in Discord unless you change them here.
					</Typography>
					<Box mt={1}>{renderProposals(decisions, true)}</Box>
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
								<AccordionDetails>{renderProposals(entries, false)}</AccordionDetails>
							</Accordion>
						);
					})}
				</Section>
			)}

			{preview && proposals.length > 0 && (
				<Box sx={{ mt: 2 }}>
					<Button
						color="primary"
						variant="contained"
						disabled={loading || changes.length === 0 || preview.missingPermissions.length > 0}
						onClick={() => requestCommandPermissions(guildId, changes)}
					>
						{changes.length === 1 ? 'Apply 1 change in Discord' : `Apply ${changes.length} changes in Discord`}
					</Button>
					<Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
						Discord will ask you to let Skyra edit command permissions. Skyra uses that once, for these changes, and doesn&apos;t keep it.
					</Typography>
				</Box>
			)}
		</>
	);
};

export default memo(CommandPermissionsSettings);
