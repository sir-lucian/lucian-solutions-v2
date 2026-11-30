import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_FILE_SERVER_URL: { public: true },
	STRIPE_SECRET_KEY: {
		description: 'Server-only Stripe secret API key',
		schema: (value) => value
	},
	STRIPE_RETURN_ORIGIN: {
		description: 'Canonical origin for Stripe Checkout return URLs',
		schema: (value) => value
	},
	STRIPE_PUBLISHABLE_KEY: {
		public: true
	},
	PUBLIC_PAYMENT_URL: { public: true }
});
