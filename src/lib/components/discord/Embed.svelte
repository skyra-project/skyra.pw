<script lang="ts">
	import type { Snippet } from 'svelte';
	import Avatar from './Avatar.svelte';
	import { profiles, type ProfileName } from './profiles.ts';

	interface Props {
		color?: string;
		title?: string;
		author?: ProfileName;
		footer?: string;
		children: Snippet;
	}

	const { color = '#1e1f22', title, author, footer, children }: Props = $props();
</script>

<div class="mt-1 max-w-fit rounded-sm border-l-4 bg-base-200 p-3" style:border-color={color}>
	{#if author}
		<div class="mb-2 flex items-center gap-2">
			<Avatar user={author} class="size-5" />
			<span class="font-bold">{profiles[author].name}</span>
		</div>
	{/if}
	{#if title}
		<div class="mb-2 font-bold">{title}</div>
	{/if}
	{@render children()}
	{#if footer}
		<div class="mt-2 text-sm text-base-content/70">{footer}</div>
	{/if}
</div>
