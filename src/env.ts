import { defineEnvVars } from '@sveltejs/kit/env';

function parseSecret(name: string, value: string | undefined) {
	if (!value) return undefined;
	if (value.length < 32) throw new Error(`${name} must have at least 32 characters`);
	return value;
}

function parseOrigin(name: string, value: string) {
	const url = URL.parse(value);
	// Without the protocol, the host would be read as one:
	if (!url || !/^https?:$/.test(url.protocol)) throw new Error(`${name} must be an address that starts with http:// or https://`);
	return url.origin;
}

export const variables = defineEnvVars({
	SKYRA_API_URL: {
		description: "The base URL of Skyra's API. Without it, the commands come from the public one, and there is no dashboard",
		schema: (value) => (value ? parseOrigin('SKYRA_API_URL', value) : undefined)
	},
	SKYRA_API_SECRET: {
		description: "The secret Skyra's API identifies this website with. Without it, there is no dashboard",
		schema: (value) => parseSecret('SKYRA_API_SECRET', value)
	},
	SESSION_SECRET: {
		description: 'The secret that encrypts the session cookies. Without it, nobody can log in',
		schema: (value) => parseSecret('SESSION_SECRET', value)
	},
	SKYRA_CLIENT_ID: {
		public: true,
		description: "The ID of Skyra's Discord application",
		schema: (value) => value || '266624760782258186'
	},
	SKYRA_CLIENT_SECRET: {
		description: "The OAuth2 client secret of Skyra's Discord application. Without it, nobody can log in to Skyra",
		schema: (value) => value || undefined
	}
});
