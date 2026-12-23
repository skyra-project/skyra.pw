<script lang="ts">
	import { apps } from '#lib/apps.ts';
	import Hero from '#lib/components/Hero.svelte';
	import InviteCard from '#lib/components/InviteCard.svelte';
	import OtherApps from '#lib/components/OtherApps.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import AutomodFeature from './AutomodFeature.svelte';
	import ModerationFeature from './ModerationFeature.svelte';
</script>

<Seo title="Skyra" description="A customizable, multilanguage Discord app for moderation and logging, 100% for free." image={apps.skyra.avatar} />

<Hero app={apps.skyra} title={['Imagine a', 'moderation app']}>
	A very customizable multilanguage application to help you moderate your server, with a complete logging suite and more,
</Hero>

<AutomodFeature />
<ModerationFeature />

<section class="prose mt-32 max-w-none">
	<h3 class="text-center text-3xl font-bold">And more!</h3>
	<p>Skyra not only comes with a very complete moderation suite, but also:</p>
	<ul>
		<li>
			<span class="icon-inline icon-[ph--chat-text-duotone] text-warning"></span>
			<strong>A large logging suite:</strong> Skyra can log almost everything that happens in your server: moderation actions, message updates and
			deletions, channel updates and deletions, role updates and deletions, server updates, members changing voice channels, and more.
		</li>
		<li>
			<span class="icon-inline icon-[ph--twitch-logo-duotone] text-purple-500"></span>
			<strong>Twitch notifications:</strong> Skyra can post in your server when your favorite streamers go live or end their stream.
		</li>
		<li>
			<span class="icon-inline icon-[ph--money-wavy-duotone] text-error"></span>
			<strong>No paywalls:</strong> all of Skyra's features are <strong>available for free</strong> and all logs are sent to your server as soon
			as they happen, without any delay. Skyra Project <strong>will never paywall core features</strong>, and also
			<strong>strongly believes in Open-Source Software</strong>, making all the apps' source code freely available to everyone, and will always
			stay that way.
		</li>
	</ul>
	<p class="text-center"><a href="/commands" class="btn mt-4 no-underline btn-primary">See all commands</a></p>
</section>

<InviteCard app={apps.skyra} />
<OtherApps app={apps.skyra} />
