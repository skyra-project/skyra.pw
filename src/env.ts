import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	SKYRA_API_URL: {
		description: "The base URL of Skyra's API",
		schema: (value) => new URL(value || 'https://api.skyra.pw').origin
	},
	SKYRA_API_SECRET: {
		description: "The secret Skyra's API identifies this website with. Without it, there is no dashboard",
		schema: (value) => value || undefined
	},
	SESSION_SECRET: {
		description: 'The secret that encrypts the session cookies. Without it, nobody can log in',
		schema: (value) => {
			if (!value) return undefined;
			if (value.length < 32) throw new Error('SESSION_SECRET must have at least 32 characters');
			return value;
		}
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
