import { defineEnvVars } from '@sveltejs/kit/env';

function parseOrigin(name: string, value: string) {
	const url = URL.parse(value);
	// Without the protocol, the host would be read as one:
	if (!url || !/^https?:$/.test(url.protocol)) throw new Error(`${name} must be an address that starts with http:// or https://`);
	return url.origin;
}

export const variables = defineEnvVars({
	SKYRA_API_URL: {
		description: "The base URL of Skyra's API",
		schema: (value) => parseOrigin('SKYRA_API_URL', value || 'https://api.skyra.pw')
	},
	SKYRA_CLIENT_ID: {
		public: true,
		description: "The ID of Skyra's Discord application",
		schema: (value) => value || '266624760782258186'
	}
});
