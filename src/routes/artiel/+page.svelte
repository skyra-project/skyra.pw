<script lang="ts">
	import { apps } from '#lib/apps.ts';
	import Feature from '#lib/components/Feature.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import InviteCard from '#lib/components/InviteCard.svelte';
	import OtherApps from '#lib/components/OtherApps.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Board from '#lib/components/sokoban/Board.svelte';
	import { DefaultLevel, parseLevel } from '#lib/components/sokoban/level.ts';
</script>

<Seo title="Artiel" description="A multilanguage Discord app that brings games and fun to your server." image={apps.artiel.avatar} />

<Hero app={apps.artiel} title={['Imagine an', 'entertainment app']}>
	A very customizable multilanguage application to bring games to your server, with a few entertainment features and more,
</Hero>

<Feature icon="icon-[ph--game-controller-fill]" reverse>
	{#snippet title()}
		Artiel can play <span class="underline underline-offset-4">Sokoban</span>
	{/snippet}

	<p>Push every box onto a target, without getting any of them stuck. Pick one of the levels with <code>/sokoban</code>, or bring your own.</p>
	<p>
		<a href="/artiel/sokoban" class="btn no-underline btn-neutral">
			<span class="icon-[ph--pencil-ruler-duotone] size-5"></span> Make your own level
		</a>
	</p>

	{#snippet preview()}
		<div class="mx-auto rounded-xl bg-base-200 p-4 shadow-xl"><Board rows={parseLevel(DefaultLevel)} /></div>
	{/snippet}
</Feature>

<Feature icon="icon-[ph--confetti-fill]">
	{#snippet title()}
		And plenty of <span class="underline underline-offset-4">fun</span>
	{/snippet}

	<ul>
		<li>
			<span class="icon-inline icon-[ph--heart-duotone] text-error"></span> <strong>Ship</strong> two members and get their name, or measure their
			love.
		</li>
		<li>
			<span class="icon-inline icon-[ph--circles-four-duotone] text-info"></span> <strong>Pop</strong> a whole board of bubbles, and be the first
			to find the solution.
		</li>
		<li>
			<span class="icon-inline icon-[ph--dog-duotone] text-warning"></span> <strong>Look at pictures</strong> of cats, dogs, foxes, bunnies, and shibes.
		</li>
		<li>
			<span class="icon-inline icon-[ph--image-square-duotone] text-success"></span> <strong>Make memes</strong> with your friends in them, or read
			an xkcd comic.
		</li>
		<li><span class="icon-inline icon-[ph--dice-five-duotone]"></span> <strong>Roll the dice</strong> when you can't decide.</li>
	</ul>
</Feature>

<InviteCard app={apps.artiel} />
<OtherApps app={apps.artiel} />
