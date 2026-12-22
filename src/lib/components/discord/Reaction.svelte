<script lang="ts">
	import type { Snippet } from 'svelte';

	const { count, self = false, children }: { count: number; self?: boolean; children: Snippet } = $props();
</script>

<span
	class={[
		'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5',
		self ? 'border-[#5865f2] bg-[#5865f2]/15' : 'border-transparent bg-base-content/10'
	]}
>
	{@render children()}
	<span class="font-bold">{count}</span>
</span>
