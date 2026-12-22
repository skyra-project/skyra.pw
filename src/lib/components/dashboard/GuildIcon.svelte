<script lang="ts">
	interface Props {
		guild: { id: string; name: string; icon: string | null };
	}

	const { guild }: Props = $props();

	const initials = $derived(
		guild.name
			.split(/\s+/)
			.map((word) => [...word][0])
			.join('')
			.slice(0, 3)
	);
</script>

{#if guild.icon}
	<img src="https://cdn.discordapp.com/icons/{guild.id}/{guild.icon}.webp?size=96" alt="" class="size-12 shrink-0 rounded-2xl" />
{:else}
	<span class="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-base-300 font-semibold" aria-hidden="true">{initials}</span>
{/if}
