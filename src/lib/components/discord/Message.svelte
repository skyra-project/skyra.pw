<script lang="ts">
	import type { Snippet } from 'svelte';
	import Avatar from './Avatar.svelte';
	import Mention from './Mention.svelte';
	import { profiles, type ProfileName } from './profiles.ts';

	interface Props {
		name: ProfileName;
		ephemeral?: boolean;
		command?: { user: ProfileName; name: string };
		children: Snippet;
	}

	const { name, ephemeral = false, command, children }: Props = $props();

	const profile = $derived(profiles[name]);
</script>

<div class={['message', ephemeral && 'ephemeral']}>
	<Avatar user={name} class={['size-8 md:size-12', command && 'mt-6'].filter(Boolean).join(' ')} />
	<div class="min-w-0 grow max-sm:text-xs">
		{#if command}
			<div class="reply">
				<Avatar user={command.user} class="size-4" />
				<span class="font-bold">{profiles[command.user].name}</span>
				used
				<Mention kind="app">{command.name}</Mention>
			</div>
		{/if}
		<div class="mb-0.5 flex items-center">
			<span class="font-bold">{profile.name}</span>
			{#if profile.app}
				<span class="badge-app"><span class="icon-[ph--check-fat-fill] size-2 sm:size-3"></span> APP</span>
			{/if}
		</div>
		<div>{@render children()}</div>
		{#if ephemeral}
			<div class="mt-1.5 flex items-center gap-1 text-sm text-base-content/60">
				<span class="icon-[ph--eye-duotone]"></span> Only you can see this
			</div>
		{/if}
	</div>
</div>

<style>
	@reference '../../../app.css';

	.message {
		@apply flex w-full gap-2 rounded-xl p-2 sm:gap-4 sm:p-4;
	}

	.message:not(.ephemeral):hover {
		background-color: oklch(from var(--color-base-300) calc(l + 0.01) c h);
	}

	.ephemeral {
		@apply border-l-2 border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/15;
	}

	.badge-app {
		@apply ml-1 flex items-center gap-0.5 rounded-md bg-[#5865f2] px-1 py-0.5 text-[0.625rem] leading-none font-bold text-white md:text-xs md:leading-none;
	}

	.reply {
		@apply relative mb-1 flex items-center gap-1 text-sm;
	}

	/* The line that connects the avatar with the command's user: */
	.reply::before {
		@apply absolute top-1/2 right-full bottom-0 mr-1 -mb-0.5 border-base-content/20 content-[''];
		left: calc(-1 * (1rem + 0.5rem));
		border-width: 2px 0 0 2px;
		border-top-left-radius: 6px;
	}

	@media (width >= 48rem) {
		.reply::before {
			left: calc(-1 * (1.5rem + 1rem));
		}
	}
</style>
