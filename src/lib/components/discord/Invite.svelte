<script lang="ts">
	import SkyraLogo from '../SkyraLogo.svelte';
</script>

<div class="mt-2 rounded-md bg-base-200 p-2 shadow-lg sm:p-4">
	<span class="text-xs font-extrabold uppercase">You've been invited to join a server</span>
	<div class="mt-2 flex items-center gap-4">
		<div class="size-8 flex-none rounded-xl bg-base-content/20 sm:size-12"><SkyraLogo class="p-1" /></div>
		<div class="grow">
			<div class="font-bold">Skyra Lounge</div>
			<div class="flex flex-wrap items-center gap-x-4">
				<span><span class="mr-1 inline-block size-2 rounded-full bg-green-500"></span>0 Online</span>
				<span><span class="mr-1 inline-block size-2 rounded-full bg-base-content/80"></span>0 Members</span>
			</div>
		</div>
		<span class="btn pointer-events-none btn-error max-sm:btn-sm" aria-hidden="true">Join</span>
	</div>
</div>
