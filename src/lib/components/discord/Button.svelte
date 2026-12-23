<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends HTMLButtonAttributes {
		color?: 'blurple' | 'gray' | 'green' | 'red';
		children: Snippet;
	}

	const { color = 'blurple', children, ...rest }: Props = $props();

	const colors = {
		blurple: 'bg-[#5865f2] hover:bg-[#4752c4]',
		gray: 'bg-[#4e5058] hover:bg-[#6d6f78]',
		green: 'bg-[#248046] hover:bg-[#1a6334]',
		red: 'bg-[#da373c] hover:bg-[#a12828]'
	};
</script>

<button type="button" class={['btn mt-1 border-0 text-white shadow-none btn-sm sm:btn-md', colors[color]]} {...rest}>{@render children()}</button>
