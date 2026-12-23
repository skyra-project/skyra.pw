<script lang="ts">
	import Button from '#lib/components/discord/Button.svelte';
	import Embed from '#lib/components/discord/Embed.svelte';
	import InlineCode from '#lib/components/discord/InlineCode.svelte';
	import Message from '#lib/components/discord/Message.svelte';
	import Messages from '#lib/components/discord/Messages.svelte';
	import Feature from '#lib/components/Feature.svelte';

	let group = $state(false);
	let subscribed = $state(false);

	const label = $derived(group ? 'Group reminder' : 'Personal reminder');
</script>

<Feature icon="icon-[ph--bell-fill]" reverse>
	{#snippet title()}
		Teryl can handle <span class="underline underline-offset-4">reminders</span>
	{/snippet}

	<p>With 5 seconds of precision, Teryl can send reminders accurately on time.</p>

	<p>You can define the reminder's scope:</p>
	<ul>
		<li>
			<span class="icon-inline icon-[ph--user-duotone]"></span>
			<strong>Personal reminder:</strong> the default, sends the reminder to your direct messages.
		</li>
		<li>
			<span class="icon-inline icon-[ph--users-three-duotone] text-purple-500"></span>
			<strong>Group reminder:</strong> sends the reminder to the channel, and up to 24 users can join, then sends the reminder mentioning the subscribed
			users.
		</li>
	</ul>

	<p>And even whether or not a reminder should be silent!</p>
	<ul>
		<li>
			<span class="icon-inline icon-[ph--bell-duotone] text-warning"></span>
			<strong>Notify:</strong> the reminder will create a push notification if you're not on Discord.
		</li>
		<li>
			<span class="icon-inline icon-[ph--bell-z-duotone]"></span>
			<strong>Silent:</strong> the reminder will not notify you until you're on Discord.
		</li>
	</ul>

	{#snippet preview()}
		<button type="button" class="tooltip btn" aria-label={label} data-tip={label} onclick={() => (group = !group)}>
			<span class={['size-6', group ? 'icon-[ph--users-three-duotone]' : 'icon-[ph--user-duotone]']}></span>
		</button>
		<Messages>
			<Message name="teryl" command={{ user: 'stella', name: 'reminders create' }} ephemeral={!group}>
				Created a new reminder with ID <InlineCode>OkNf6vBakqY7BQksgub-Y</InlineCode>, I will send you a message
				<span class="rounded-md bg-base-content/10 px-0.5">in 2 hours</span>.
				{#if group}
					Click on the button to (un)subscribe to the reminder.
					<Embed color="#6b79c9" footer="OkNf6vBakqY7BQksgub-Y">My little group reminder!</Embed>
					<Button onclick={() => (subscribed = !subscribed)}>Subscribe ({subscribed ? 1 : 0}/24)</Button>
				{/if}
			</Message>
		</Messages>
	{/snippet}
</Feature>
