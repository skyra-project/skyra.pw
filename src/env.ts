import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	SKYRA_API_URL: {
		description: "The base URL of Skyra's API",
		schema: (value) => new URL(value || 'https://api.skyra.pw').origin
	}
});
