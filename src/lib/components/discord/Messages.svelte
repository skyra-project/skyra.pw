<script lang="ts">
	import type { Snippet } from 'svelte';

	const { children }: { children: Snippet } = $props();
</script>

<div class="flex w-full flex-col rounded-xl surface-discord shadow-md">{@render children()}</div>
