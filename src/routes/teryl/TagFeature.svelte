<script lang="ts">
	import Embed from '#lib/components/discord/Embed.svelte';
	import Mention from '#lib/components/discord/Mention.svelte';
	import Message from '#lib/components/discord/Message.svelte';
	import Messages from '#lib/components/discord/Messages.svelte';
	import Feature from '#lib/components/Feature.svelte';

	let card = $state(false);
	let hidden = $state(false);
	let suggesting = $state(false);

	const options = $derived([
		{
			label: card ? 'Card' : 'Text',
			icon: card ? 'icon-[ph--chat-text-duotone] text-teryl' : 'icon-[ph--text-align-left-duotone] text-teryl',
			toggle: () => (card = !card)
		},
		{
			label: hidden ? 'Hidden' : 'Visible',
			icon: hidden ? 'icon-[ph--eye-slash-duotone] text-base-content/60' : 'icon-[ph--eye-duotone] text-warning',
			toggle: () => (hidden = !hidden)
		},
		{
			label: suggesting ? 'Suggesting' : 'Not suggesting',
			icon: suggesting ? 'icon-[ph--user-duotone] text-purple-500' : 'icon-[ph--user-circle-dashed-duotone] text-base-content/60',
			toggle: () => (suggesting = !suggesting)
		}
	]);
</script>

<Feature icon="icon-[ph--tag-fill]">
	{#snippet title()}
		Teryl can do <span class="underline underline-offset-4">tags</span>
	{/snippet}

	<p>Chunks of text you can store in the app for referencing later.</p>

	<p>You can define the tag's style:</p>
	<ul>
		<li>
			<span class="icon-inline icon-[ph--text-align-left-duotone] text-teryl"></span>
			<strong>Text:</strong> the default, displays the content as-is like a normal message.
		</li>
		<li>
			<span class="icon-inline icon-[ph--chat-text-duotone] text-teryl"></span>
			<strong>Card:</strong> displays the content inside a card.
		</li>
	</ul>

	<p>And you can change how the tag is sent!</p>
	<ul>
		<li>
			<span class="icon-inline icon-[ph--eye-slash-duotone] text-base-content/60"></span>
			<strong>Hide:</strong> hide the message, perfect for checking a tag before showing it.
		</li>
		<li>
			<span class="icon-inline icon-[ph--user-duotone] text-purple-500"></span>
			<strong>Suggest:</strong> suggest the tag to a user, this will ping only the specified user.
		</li>
	</ul>

	{#snippet preview()}
		<Messages>
			<Message name="teryl" command={{ user: 'stella', name: 'tag' }} ephemeral={hidden}>
				{#if suggesting}
					<div class="font-bold">Tag suggestion for <Mention>user</Mention>:</div>
				{/if}
				{#if card}
					<Embed color="#6b79c9">Teryl is a misc and utilities Discord app.</Embed>
				{:else}
					Teryl is a misc and utilities Discord app.
				{/if}
			</Message>
		</Messages>
		<div class="flex gap-2 lg:flex-col">
			{#each options as option, i (i)}
				<button type="button" class="tooltip btn lg:tooltip-right" aria-label={option.label} data-tip={option.label} onclick={option.toggle}>
					<span class={['size-6', option.icon]}></span>
				</button>
			{/each}
		</div>
	{/snippet}
</Feature>
