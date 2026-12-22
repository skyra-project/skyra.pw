<script lang="ts">
	import type { App } from '#lib/apps.ts';
	import { SupportServer } from '#lib/links.ts';

	const { app }: { app: App } = $props();
</script>

<section class="relative isolate mt-32 flex flex-col items-center p-12 text-center text-white">
	<div
		class="absolute inset-0 -z-10 -rotate-2 rounded-xl shadow-lg"
		style:background="linear-gradient(to bottom right in oklch, {app.gradient[0]}, {app.gradient[1]} 70%)"
	></div>
	<h2 class="mb-4 text-3xl font-bold">Liking what you see?</h2>
	<div class="join">
		<a href={app.invite} rel="external" class="btn join-item border-transparent btn-ghost text-white shadow-none hover:bg-white/15">
			Invite {app.name}
		</a>
		<a href={SupportServer} class="btn join-item border-transparent btn-ghost text-white shadow-none hover:bg-white/15">Support Server</a>
	</div>
</section>
