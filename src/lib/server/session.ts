import type { AppId } from '#lib/apps.ts';
import type { User } from '#lib/user.ts';
import type { Cookies } from '@sveltejs/kit';
import { SESSION_SECRET } from '$app/env/private';
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';

const Algorithm = 'aes-256-gcm';
const IvLength = 12;
const TagLength = 16;

/** How long a session lasts, in seconds. */
const MaxAge = 60 * 60 * 24 * 7;

export interface Session {
	user: User;
	/** The user's Discord token, only kept for the apps that have a dashboard. */
	token: string | null;
	expiresAt: number;
}

const key = SESSION_SECRET ? Buffer.from(hkdfSync('sha256', SESSION_SECRET, '', 'skyra.pw session', 32)) : null;

/** Whether sessions can be created, which needs a secret. */
export const hasSessions = key !== null;

/**
 * What the cookies need so browsers accept the `__Host-` prefix, which stops the other websites under the same domain from
 * setting them. Browsers also take these from http://localhost, except for Safari.
 */
export const HostCookie = { path: '/', secure: true, httpOnly: true, sameSite: 'lax' } as const;

/** Each app has its own login, and so its own cookie. */
function getCookieName(app: AppId) {
	return `__Host-${app}-auth`;
}

export function getSession(cookies: Cookies, app: AppId): Session | null {
	const name = getCookieName(app);
	const value = cookies.get(name);
	if (!value) return null;

	const session = decrypt(value, name);
	return session && session.expiresAt > Date.now() ? session : null;
}

export function setSession(cookies: Cookies, app: AppId, session: Omit<Session, 'expiresAt'>) {
	const name = getCookieName(app);
	const value = encrypt({ ...session, expiresAt: Date.now() + MaxAge * 1000 }, name);
	cookies.set(name, value, { ...HostCookie, maxAge: MaxAge });
}

export function deleteSession(cookies: Cookies, app: AppId) {
	cookies.delete(getCookieName(app), HostCookie);
}

// The cookie's name is authenticated too, so one app's session can't be used as another's.

function encrypt(session: Session, name: string): string {
	if (!key) throw new Error('SESSION_SECRET is not set');

	const iv = randomBytes(IvLength);
	const cipher = createCipheriv(Algorithm, key, iv, { authTagLength: TagLength }).setAAD(Buffer.from(name));
	const data = Buffer.concat([cipher.update(JSON.stringify(session), 'utf8'), cipher.final()]);
	return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url');
}

function decrypt(value: string, name: string): Session | null {
	if (!key) return null;

	try {
		const buffer = Buffer.from(value, 'base64url');
		const decipher = createDecipheriv(Algorithm, key, buffer.subarray(0, IvLength), { authTagLength: TagLength })
			.setAAD(Buffer.from(name))
			.setAuthTag(buffer.subarray(IvLength, IvLength + TagLength));
		const data = decipher.update(buffer.subarray(IvLength + TagLength), undefined, 'utf8') + decipher.final('utf8');
		return JSON.parse(data) as Session;
	} catch {
		// The cookie was modified, or encrypted with another secret:
		return null;
	}
}
