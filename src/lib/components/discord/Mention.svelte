<script lang="ts">
	import type { Snippet } from 'svelte';

	const { kind = 'mention', children }: { kind?: 'mention' | 'app'; children: Snippet } = $props();
</script>

<span class="rounded-md bg-[#5865f2]/30 px-0.5 font-normal text-[#3b47c9] transition-colors hover:bg-[#5865f2] hover:text-white dark:text-[#c9cdfb]">
	{kind === 'app' ? '/' : '@'}{@render children()}
</span>
