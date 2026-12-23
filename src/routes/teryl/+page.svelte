<script lang="ts">
	import { apps } from '#lib/apps.ts';
	import Hero from '#lib/components/Hero.svelte';
	import InviteCard from '#lib/components/InviteCard.svelte';
	import OtherApps from '#lib/components/OtherApps.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import ReminderFeature from './ReminderFeature.svelte';
	import TagFeature from './TagFeature.svelte';
</script>

<Seo title="Teryl" description="A multilanguage Discord app with reminders, tags, and many more tools for your server." image={apps.teryl.avatar} />

<Hero app={apps.teryl} title={['Imagine a', 'tools and misc app']}>
	A very customizable multilanguage application to cover many features and tools for your server,
</Hero>

<ReminderFeature />
<TagFeature />

<InviteCard app={apps.teryl} />
<OtherApps app={apps.teryl} />
