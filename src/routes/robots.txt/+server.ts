import { LiveOrigin } from '#lib/links.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url }) => {
	// The other websites, such as the beta, tell search engines to leave out their pages, but files are served without that header:
	const rules = url.origin === LiveOrigin ? ['Disallow:'] : ['ico', 'png', 'svg', 'webp'].map((type) => `Disallow: /*.${type}$`);
	return new Response(['User-agent: *', ...rules, `Sitemap: ${url.origin}/sitemap.xml`, ''].join('\n'), {
		headers: { 'content-type': 'text/plain' }
	});
};
