import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url }) => {
	return new Response(`User-agent: *\nDisallow:\nSitemap: ${url.origin}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain' } });
};
