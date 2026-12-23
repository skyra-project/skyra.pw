<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** The icon's CSS class. */
		icon: string;
		title: Snippet;
		children: Snippet;
		preview?: Snippet;
		/** Whether to place the preview before the text on wide screens. */
		reverse?: boolean;
	}

	const { icon, title, children, preview, reverse = false }: Props = $props();
</script>

<section class={['mt-32 grid w-full gap-8 md:gap-12 lg:gap-20', preview && 'lg:grid-cols-2']}>
	<div class="prose max-w-none">
		<h3 class="mt-0 mb-4 text-3xl font-bold">
			<span class={['mr-1 inline-block size-8 align-text-bottom', icon]}></span>
			{@render title()}
		</h3>
		{@render children()}
	</div>
	{#if preview}
		<div class={['flex min-w-0 flex-col items-center gap-4 lg:flex-row', reverse && 'lg:order-first lg:flex-row-reverse']}>
			{@render preview()}
		</div>
	{/if}
</section>
