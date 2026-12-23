<script lang="ts">
	import Invite from '#lib/components/discord/Invite.svelte';
	import Mention from '#lib/components/discord/Mention.svelte';
	import Message from '#lib/components/discord/Message.svelte';
	import Messages from '#lib/components/discord/Messages.svelte';
	import Reaction from '#lib/components/discord/Reaction.svelte';
	import Feature from '#lib/components/Feature.svelte';
	import ModePicker from '#lib/components/ModePicker.svelte';

	const filters = [
		{ name: 'Attachments', title: 'attachments', alert: "file attachments aren't allowed in this channel." },
		{ name: 'Capitals', title: 'capital letters', alert: 'please reduce your use of capital letters.' },
		{ name: 'Invites', title: 'invites', alert: "invite links aren't allowed in this channel." },
		{ name: 'Links', title: 'bad links', alert: "you sent links that aren't allowed here." },
		{ name: 'Mentions', title: 'excessive mentions', alert: 'you mentioned too many people.' },
		{ name: 'Lines', title: 'excessive lines', alert: 'your message contains too many lines.' },
		{ name: 'Reactions', title: 'bad reactions', alert: 'you cannot react with that emoji.' },
		{ name: 'Spam', title: 'spam', alert: 'please refrain from reposting the same message multiple times.' },
		{ name: 'Words', title: 'bad words', alert: 'you said something that is not allowed in this server.' }
	] as const;

	const links = [
		'https://definitely-not-phishing.example',
		'https://redundant-spam-links.example',
		'https://too-many-links.example',
		'https://trojan-horse.example',
		'https://not-a-virus.example'
	];

	let index = $state(0);
	const filter = $derived(filters[index]!);
</script>

<Feature icon="icon-[ph--shield-fill]" reverse>
	{#snippet title()}
		Skyra can act on <span class="underline underline-offset-4">{filter.title}</span>
	{/snippet}

	<p>Enjoy the power of moderation with Skyra, a fully customizable moderation app for your server.</p>

	<p>You can define what Skyra should do on every infraction:</p>
	<ul>
		<li>
			<span class="icon-inline icon-[ph--arrow-u-up-left]"></span>
			<strong>Alert the user:</strong> send a message notifying the user of their infraction.
		</li>
		<li>
			<span class="icon-inline icon-[ph--flag-fill] text-warning"></span>
			<strong>Post moderation log:</strong> send a message to the moderation log channel for moderators to see.
		</li>
		<li>
			<span class="icon-inline icon-[ph--trash-simple-fill] text-error"></span>
			<strong>Delete the message:</strong> delete the message that triggered the infraction, keeping your channels clean.
		</li>
	</ul>

	<p>And even what Skyra should do after repeated infractions!</p>
	<ul>
		<li>
			<span class="icon-inline icon-[ph--shield-check-duotone] text-purple-500"></span>
			<strong>Define the punishment action:</strong> from a simple warning to a full ban, and everything in between, with a customizable
			<strong>punishment duration</strong> ranging from seconds to even years, or permanent.
		</li>
		<li>
			<span class="icon-inline icon-[ph--hourglass-duotone]"></span>
			<strong>Define the threshold:</strong> how many infractions are needed within a period of time before the punishment is applied.
		</li>
	</ul>

	{#snippet preview()}
		<ModePicker label="Filter" options={filters.map((entry) => entry.name)} bind:value={index} />
		<Messages>
			{#if filter.name === 'Spam'}
				<Message name="baddie">Guys look at me!</Message>
				<Message name="baddie">Guys look at me!</Message>
			{/if}
			<Message name={filter.name === 'Reactions' ? 'stella' : 'baddie'}>
				{#if filter.name === 'Attachments'}
					Have you seen this????
					<div class="mt-1 grid max-w-96 grid-cols-2 gap-2">
						{#each { length: 4 }, image (image)}
							<div class="flex aspect-video items-center justify-center rounded-lg bg-base-100 shadow-lg">
								<span class="icon-[ph--image-duotone] size-16 text-base-content/20 motion-safe:animate-pulse"></span>
							</div>
						{/each}
					</div>
				{:else if filter.name === 'Capitals'}
					I CAN TALK IN ALL UPPER CASES, <strong>AND SKYRA WILL NOT STOP ME!</strong>
				{:else if filter.name === 'Invites'}
					Everyone join my server! <span class="text-info">https://discord.gg/6gakFR2</span>
					<Invite />
				{:else if filter.name === 'Links'}
					Everyone check out those links!
					<ul class="ml-5 list-disc">
						{#each links as link (link)}
							<li class="break-all text-info">{link}</li>
						{/each}
					</ul>
				{:else if filter.name === 'Mentions'}
					Everyone notice me! <Mention>everyone</Mention> <Mention>members</Mention> <Mention>moderators</Mention>
				{:else if filter.name === 'Lines'}
					Hehehehe
					<div class="h-36"></div>
					So many lines!
				{:else if filter.name === 'Reactions'}
					Hey folks! I have great news to share!
					<div class="mt-1 flex gap-1">
						<Reaction count={7} self><span class="icon-[ph--cheers-fill] text-success"></span></Reaction>
						<Reaction count={1}><span class="icon-[ph--knife-fill] text-error"></span></Reaction>
					</div>
				{:else if filter.name === 'Spam'}
					Guys look at me!
				{:else}
					I would like to say that you're a <strong>disgusting</strong> person.
				{/if}
			</Message>
			<Message name="skyra">Dear <Mention>Baddie</Mention>, {filter.alert}</Message>
		</Messages>
	{/snippet}
</Feature>
