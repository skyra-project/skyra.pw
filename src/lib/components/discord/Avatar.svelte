<script lang="ts">
	import { profiles, type Profile, type ProfileName } from './profiles.ts';

	const { user, class: className }: { user: ProfileName; class?: string } = $props();

	const avatar = $derived<Profile['avatar']>(profiles[user].avatar);
</script>

{#if 'image' in avatar}
	<img src={avatar.image} width="48" height="48" alt="" class={['flex-none rounded-full', className]} />
{:else}
	<span class={['flex-none', avatar.icon, className]}></span>
{/if}
