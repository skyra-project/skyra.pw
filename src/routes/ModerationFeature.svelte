<script lang="ts">
	import Embed from '#lib/components/discord/Embed.svelte';
	import Message from '#lib/components/discord/Message.svelte';
	import Messages from '#lib/components/discord/Messages.svelte';
	import Feature from '#lib/components/Feature.svelte';
	import ModePicker from '#lib/components/ModePicker.svelte';

	interface Action {
		name: string;
		color: string;
		/** The color when the action is temporary, if it can be. */
		temporary?: string;
		/** The color when the action is undone, if it can be. */
		undo?: string;
	}

	const actions: readonly Action[] = [
		{ name: 'Ban', color: '#f44336', temporary: '#e57373', undo: '#03a9f4' },
		{ name: 'Kick', color: '#ff9800' },
		{ name: 'Softban', color: '#ff5722' },
		{ name: 'Timeout', color: '#ffc107', temporary: '#ffc107', undo: '#03a9f4' },
		{ name: 'Voice Kick', color: '#ff9800' },
		{ name: 'Voice Mute', color: '#ffc107', temporary: '#ffd54f', undo: '#03a9f4' },
		{ name: 'Warning', color: '#ffeb3b', temporary: '#fff176', undo: '#03a9f4' }
	];

	let index = $state(0);
	let variant = $state<'temporary' | 'undo' | null>(null);

	const action = $derived(actions[index]!);
	const embed = $derived.by(() => {
		if (variant === 'temporary' && action.temporary) return { color: action.temporary, type: `Temporary ${action.name}` };
		if (variant === 'undo' && action.undo) return { color: action.undo, type: `Remove ${action.name}` };
		return { color: action.color, type: action.name };
	});

	function toggle(value: 'temporary' | 'undo') {
		variant = variant === value ? null : value;
	}
</script>

<Feature icon="icon-[ph--shield-fill]">
	{#snippet title()}
		A complete suite for <span class="underline underline-offset-4">moderation logs</span>
	{/snippet}

	<p>
		Easily searchable moderation logs, with a complete history of every action taken by Skyra in your server, and with the ability to filter them
		later by user, action, and more!
	</p>
	<p>
		<span class="icon-inline icon-[ph--binoculars-duotone] text-purple-500"></span>
		Skyra can also listen for external moderation actions. You prefer banning by hand than by app? Good news, Skyra can be configured to listen and
		log external bans, retrieving the reason from audit logs!
	</p>

	{#snippet preview()}
		<ModePicker label="Moderation action" options={actions.map((entry) => entry.name)} bind:value={index} />
		<div class="flex w-full flex-col items-center">
			<Messages>
				<Message name="skyra">
					<Embed color={embed.color} author="skyra" footer="Case 3">
						<div><strong>❯ Type:</strong> {embed.type}</div>
						<div><strong>❯ User:</strong> @baddie (541738403230777351)</div>
						<div><strong>❯ Reason:</strong> spam</div>
					</Embed>
				</Message>
			</Messages>

			<div class="join mt-4">
				<button
					type="button"
					class={['btn join-item md:w-44', variant === 'temporary' && action.temporary && 'btn-info']}
					aria-pressed={variant === 'temporary'}
					disabled={!action.temporary}
					onclick={() => toggle('temporary')}
				>
					<span class="icon-[ph--hourglass-duotone] size-5"></span> Temporary
				</button>
				<button
					type="button"
					class={['btn join-item md:w-44', variant === 'undo' && action.undo && 'btn-success']}
					aria-pressed={variant === 'undo'}
					disabled={!action.undo}
					onclick={() => toggle('undo')}
				>
					<span class="icon-[ph--arrow-counter-clockwise-duotone] size-5"></span> Undo
				</button>
			</div>
		</div>
	{/snippet}
</Feature>
