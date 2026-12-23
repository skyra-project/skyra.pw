import { redirect } from '@sveltejs/kit';
import { SupportServer } from '#lib/links.ts';

export function GET() {
	redirect(302, SupportServer, { external: true });
}
