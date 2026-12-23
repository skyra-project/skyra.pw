<script lang="ts">
	import type { Snippet } from 'svelte';

	const { children }: { children: Snippet } = $props();
</script>

<code class="rounded-md border border-base-content/15 bg-base-200 px-1 font-mono break-all">{@render children()}</code>
