import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	SKYRA_API_URL: {
		description: "The base URL of Skyra's API",
		schema: (value) => new URL(value || 'https://api.skyra.pw').origin
	},
	SKYRA_CLIENT_ID: {
		public: true,
		description: "The ID of Skyra's Discord application",
		schema: (value) => value || '266624760782258186'
	}
});
