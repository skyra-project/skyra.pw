import { SiteUrl } from '#lib/links.ts';

const pages = ['/', '/artiel', '/artiel/sokoban', '/iriss', '/nekokai', '/teryl', '/commands', '/privacy', '/terms'];

export function GET() {
	const urls = pages.map((page) => `<url><loc>${new URL(page, SiteUrl)}</loc></url>`).join('');
	const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
	return new Response(body, { headers: { 'content-type': 'application/xml', 'cache-control': 'public, max-age=86400' } });
}
