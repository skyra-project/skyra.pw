<script lang="ts">
	import { apps } from '#lib/apps.ts';
	import Button from '#lib/components/discord/Button.svelte';
	import Embed from '#lib/components/discord/Embed.svelte';
	import Message from '#lib/components/discord/Message.svelte';
	import Messages from '#lib/components/discord/Messages.svelte';
	import Feature from '#lib/components/Feature.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import InviteCard from '#lib/components/InviteCard.svelte';
	import OtherApps from '#lib/components/OtherApps.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const responses = [
		{ action: 'Accept', status: 'Accepted', button: 'green', color: '#248046', text: 'Looks good to me, movie night starts this Friday!' },
		{
			action: 'Consider',
			status: 'Considered',
			button: 'blurple',
			color: '#5865f2',
			text: "We're considering this, but we need somebody to host it."
		},
		{ action: 'Deny', status: 'Denied', button: 'red', color: '#da373c', text: "I'm afraid we can't do this one right now." }
	] as const;

	let index = $state<number | null>(null);
	const response = $derived(index === null ? null : responses[index]!);
</script>

<Seo
	title="Iriss"
	description="A customizable, multilanguage Discord app to manage your server's suggestions and feedback."
	image={apps.iriss.avatar}
/>

<Hero app={apps.iriss} title={['Imagine a', 'feedback management app']}>
	A very customizable multilanguage application to help you manage feedback from your server's users,
</Hero>

<Feature icon="icon-[ph--bookmarks-fill]" reverse>
	{#snippet title()}
		Iriss can manage <span class="underline underline-offset-4">suggestions</span>
	{/snippet}

	<p>Your members send their ideas with <code>/suggest</code>, and Iriss posts them all in one channel, each with its own number.</p>

	<p>Your team can answer every suggestion, right from its message:</p>
	<ul>
		<li><span class="icon-inline icon-[ph--check-circle-duotone] text-success"></span> <strong>Accept</strong> the ideas you are going for.</li>
		<li><span class="icon-inline icon-[ph--clock-duotone] text-info"></span> <strong>Consider</strong> the ones that need more thought.</li>
		<li><span class="icon-inline icon-[ph--x-circle-duotone] text-error"></span> <strong>Deny</strong> the rest, and tell their authors why.</li>
	</ul>

	<p>And you decide how it looks and works:</p>
	<ul>
		<li><span class="icon-inline icon-[ph--chats-circle-duotone]"></span> <strong>Threads:</strong> open one to discuss each suggestion.</li>
		<li>
			<span class="icon-inline icon-[ph--thumbs-up-duotone]"></span> <strong>Reactions:</strong> pick up to three for your members to vote with.
		</li>
		<li><span class="icon-inline icon-[ph--hourglass-duotone]"></span> <strong>Cooldown:</strong> limit how often somebody can post.</li>
	</ul>

	{#snippet preview()}
		<Messages>
			<Message name="iriss">
				<Embed color={response?.color ?? '#ddbd96'} title="#42 - stella">
					<p>What if we had a weekly movie night?</p>
					{#if response}
						<p class="mt-3 font-bold">{response.status} by a moderator:</p>
						<p>{response.text}</p>
					{/if}
				</Embed>
				<div class="flex flex-wrap gap-2">
					{#each responses as entry, i (entry.action)}
						<Button color={entry.button} aria-pressed={index === i} onclick={() => (index = index === i ? null : i)}>
							{entry.action}
						</Button>
					{/each}
				</div>
			</Message>
		</Messages>
	{/snippet}
</Feature>

<InviteCard app={apps.iriss} />
<OtherApps app={apps.iriss} />
