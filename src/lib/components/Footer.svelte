<script lang="ts">
	import { SupportServer } from '#lib/links.ts';
	import SkyraLogo from './SkyraLogo.svelte';

	const sections = [
		{
			title: 'Links',
			links: [
				{ href: SupportServer, icon: 'icon-[ph--discord-logo-duotone] text-indigo-500', text: 'Support Server' },
				{ href: 'https://github.com/skyra-project', icon: 'icon-[ph--github-logo-duotone] text-indigo-500', text: 'GitHub' },
				{ href: 'https://blog.skyra.pw', icon: 'icon-[ph--newspaper-clipping-duotone] text-primary', text: 'Blog' }
			]
		},
		{
			title: 'Donate',
			links: [
				{ href: 'https://donate.skyra.pw/patreon', icon: 'icon-[ph--patreon-logo-duotone] text-rose-600', text: 'Patreon' },
				{ href: 'https://donate.skyra.pw/paypal', icon: 'icon-[ph--paypal-logo-duotone] text-sky-600', text: 'PayPal' },
				{ href: 'https://donate.skyra.pw/kofi', icon: 'icon-[ph--coffee-duotone] text-pink-500', text: 'Ko-fi' }
			]
		},
		{
			title: 'Legal',
			links: [
				{ href: '/terms', icon: 'icon-[ph--scales-duotone] text-warning', text: 'Terms of Service' },
				{ href: '/privacy', icon: 'icon-[ph--scales-duotone] text-warning', text: 'Privacy Policy' }
			]
		}
	];
</script>

<footer class="mt-24 footer bg-base-200 p-10 text-base-content sm:footer-horizontal">
	<aside>
		<SkyraLogo class="size-12" />
		<p>Skyra Project<br />Providing reliable open-source software since 2017</p>
	</aside>
	{#each sections as section (section.title)}
		<nav aria-label={section.title}>
			<h2 class="footer-title">{section.title}</h2>
			{#each section.links as link (link.href)}
				<a class="flex link items-center gap-1.5 link-hover" href={link.href}>
					<span class={['size-5', link.icon]}></span>
					{link.text}
				</a>
			{/each}
		</nav>
	{/each}
</footer>
