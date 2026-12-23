<script lang="ts">
	import { apps } from '#lib/apps.ts';
	import Feature from '#lib/components/Feature.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import InviteCard from '#lib/components/InviteCard.svelte';
	import OtherApps from '#lib/components/OtherApps.svelte';
	import Seo from '#lib/components/Seo.svelte';
</script>

<Seo
	title="Nekokai"
	description="A multilanguage Discord app to look up anime and manga, and to react with anime images."
	image={apps.nekokai.avatar}
/>

<Hero app={apps.nekokai} title={['Imagine an', 'anime and manga app']}>
	A very customizable multilanguage application to cover your members' anime and manga needs, with a few entertainment features and more,
</Hero>

<div class="grid gap-x-20 lg:grid-cols-2">
	<Feature icon="icon-[ph--television-fill]">
		{#snippet title()}
			Nekokai can find <span class="underline underline-offset-4">anime and manga</span>
		{/snippet}

		<p>Everything about the series you're talking about, without leaving the chat:</p>
		<ul>
			<li>
				<span class="icon-inline icon-[ph--television-simple-duotone] text-nekokai"></span> <code>/anime</code> looks up any anime on AniList.
			</li>
			<li><span class="icon-inline icon-[ph--book-open-duotone] text-nekokai"></span> <code>/manga</code> does the same for manga.</li>
		</ul>
	</Feature>

	<Feature icon="icon-[ph--smiley-wink-fill]">
		{#snippet title()}
			Nekokai can help you <span class="underline underline-offset-4">react</span>
		{/snippet}

		<p>Sometimes words aren't enough, so there are over 30 commands that answer with an anime image:</p>
		<ul>
			<li>
				<span class="icon-inline icon-[ph--heart-duotone] text-error"></span> Be nice with <code>/hug</code>, <code>/pat</code>, or
				<code>/high-five</code>.
			</li>
			<li>
				<span class="icon-inline icon-[ph--smiley-angry-duotone] text-warning"></span> Or less nice, with <code>/slap</code>,
				<code>/bite</code>, or <code>/baka</code>.
			</li>
			<li>
				<span class="icon-inline icon-[ph--smiley-duotone] text-info"></span> Or say how you feel with <code>/blush</code>,
				<code>/pout</code>, or <code>/dance</code>.
			</li>
		</ul>
	</Feature>
</div>

<InviteCard app={apps.nekokai} />
<OtherApps app={apps.nekokai} />
