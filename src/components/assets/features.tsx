import { Paper } from '@mui/material';
import {
	DiscordCommand,
	DiscordEmbed,
	DiscordEmbedDescription,
	DiscordEmbedField,
	DiscordEmbedFields,
	DiscordEmbedFooter,
	DiscordMention,
	DiscordMessage,
	DiscordMessages
} from '@skyra/discord-components-react';

const heavyRightPointingArrow = '\u276F';

export default [
	{
		name: 'Moderation',
		text: [
			'Skyra offers all the standard moderation commands you expect, like banning, muting, kicking, softbanning and more.',
			'However, she also includes a wide range of unique features such as logging images and reactions, and a very advanced filter.',
			'For a full list of moderation commands, visit the commands page.'
		].join(' '),
		previewContent: (
			<Paper elevation={1}>
				<DiscordMessages>
					<DiscordMessage profile="favna">
						Skyra, mute <DiscordMention>Kyra</DiscordMention> 10m Spamming.
					</DiscordMessage>
					<DiscordMessage profile="skyra">
						<DiscordEmbed slot="embeds" color="#FFD54F" authorImage="/avatars/favna.gif" authorName="Favna#0001">
							<DiscordEmbedDescription slot="description">
								<strong>{heavyRightPointingArrow} Type</strong>: Temporary Mute
								<br />
								<strong>{heavyRightPointingArrow} User</strong>: Kyra#0001 (242043489611808769)
								<br />
								<strong>{heavyRightPointingArrow} Reason</strong>: Spamming.
								<br />
								<strong>{heavyRightPointingArrow} Expires In</strong>: 10 minutes
							</DiscordEmbedDescription>
							<DiscordEmbedFooter slot="footer" footerImage="/avatars/skyra.png" timestamp={new Date()}>
								Case 11
							</DiscordEmbedFooter>
						</DiscordEmbed>
					</DiscordMessage>
				</DiscordMessages>
			</Paper>
		)
	},
	{
		name: 'Logs',
		text: [
			'When someone deletes a message, Skyra can post what it said in a channel you choose, pictures included.',
			'She can also log edited messages, who joins and leaves, and every moderation case.',
			'You decide which logs are on, and which channels she leaves out.'
		].join(' '),
		previewContent: (
			<Paper elevation={1}>
				<DiscordMessages>
					<DiscordMessage profile="skyra">
						<DiscordEmbed
							slot="embeds"
							color="#F44336"
							authorImage="/home/fox.webp"
							authorName="@mira.k (100000000000000001)"
							image="/home/bridge.webp"
							imageAlt="A red fox crossing a snowy wooden bridge at dusk"
						>
							<DiscordEmbedDescription slot="description">Look who I met on my walk this morning!</DiscordEmbedDescription>
							<DiscordEmbedFooter slot="footer" timestamp={new Date()}>
								Message Deleted • #photo-corner
							</DiscordEmbedFooter>
						</DiscordEmbed>
					</DiscordMessage>
				</DiscordMessages>
			</Paper>
		)
	},
	{
		name: 'Members',
		text: [
			'Get to know someone before you decide what to do.',
			'Skyra shows how long they have been on Discord and in your server, which roles they have, and what they are allowed to do.'
		].join(' '),
		previewContent: (
			<Paper elevation={1}>
				<DiscordMessages>
					<DiscordMessage profile="skyra">
						<DiscordCommand slot="reply" profile="kyra" command="/whois" />
						<DiscordEmbed slot="embeds" color="#F0B232" thumbnail="/home/fox.webp">
							<DiscordEmbedDescription slot="description">
								<DiscordMention>Mira</DiscordMention> - <strong>@mira.k</strong> (<code>100000000000000001</code>)
								<br />
								<br />
								<strong>User Since</strong>: 4 years ago
								<br />
								<strong>Member Since</strong>: last year
							</DiscordEmbedDescription>
							<DiscordEmbedFields slot="fields">
								<DiscordEmbedField fieldTitle="Roles [2]">
									<DiscordMention type="role" color="#F0B232">
										Photographer
									</DiscordMention>{' '}
									<DiscordMention type="role" color="#64B5F6">
										Early Bird
									</DiscordMention>
								</DiscordEmbedField>
								<DiscordEmbedField fieldTitle="Key Permissions">Manage Messages, Manage Nicknames</DiscordEmbedField>
							</DiscordEmbedFields>
						</DiscordEmbed>
					</DiscordMessage>
				</DiscordMessages>
			</Paper>
		)
	}
];
