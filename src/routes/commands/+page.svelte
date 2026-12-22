<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const { data } = $props();

	let search = $state('');

	const query = $derived(search.trim().toLowerCase().replace(/^\//, ''));
	const categories = $derived(
		data.categories
			.map((category) => ({
				...category,
				commands: category.commands.filter(
					(command) => command.name.toLowerCase().includes(query) || command.description.toLowerCase().includes(query)
				)
			}))
			.filter((category) => category.commands.length > 0)
	);
</script>

<Seo title="Skyra's commands" description="Want to know what Skyra can do? Get information about every command available in Skyra on this page." />

<h1 class="mt-24 text-5xl font-bold">Commands</h1>

<label class="input mt-12 w-full max-w-2xl input-lg">
	<span class="icon-[ph--magnifying-glass] size-5 opacity-60"></span>
	<input type="search" bind:value={search} placeholder="Search a command..." aria-label="Search a command" />
</label>

<div class="mt-8 w-full max-w-4xl">
	{#each categories as category (category.name)}
		<section class="mt-10">
			<h2 class="mb-4 text-2xl font-bold">{category.name}</h2>
			<ul class="flex flex-col gap-2">
				{#each category.commands as command (command.name)}
					<li>
						{#snippet summary()}
							<span class="font-mono font-bold break-all">{command.name}</span>
							{#if command.access}
								<span class="badge badge-soft badge-sm badge-warning">{command.access}</span>
							{/if}
							<span class="w-full text-base-content/80">{command.description}</span>
						{/snippet}

						{#if command.details.length}
							<details class="collapse-arrow collapse bg-base-200">
								<summary class="collapse-title flex flex-wrap items-center gap-x-3 gap-y-1">{@render summary()}</summary>
								<div class="collapse-content prose max-w-none">
									{#each command.details as section (section.title)}
										<h3 class="mt-4 mb-1 text-base">{section.title}</h3>
										<!-- eslint-disable-next-line svelte/no-at-html-tags -- the server escapes the HTML in it -->
										{@html section.html}
									{/each}
								</div>
							</details>
						{:else}
							<div class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-box bg-base-200 p-4">{@render summary()}</div>
						{/if}
					</li>
				{/each}
			</ul>
		</section>
	{:else}
		<p class="mt-10 text-center" role="status">There are no commands that match your search.</p>
	{/each}
</div>
