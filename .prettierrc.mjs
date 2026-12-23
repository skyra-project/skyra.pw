import sapphirePrettierConfig from '@sapphire/prettier-config';

/** @type {import('prettier').Config} */
export default {
	...sapphirePrettierConfig,
	plugins: ['prettier-plugin-svelte', 'prettier-plugin-tailwindcss'],
	tailwindStylesheet: './src/app.css',
	overrides: [
		...(sapphirePrettierConfig.overrides ?? []),
		{ files: '*.svelte', options: { parser: 'svelte' } },
		{ files: ['README.md'], options: { tabWidth: 2, useTabs: false, printWidth: 80, proseWrap: 'always' } }
	]
};
