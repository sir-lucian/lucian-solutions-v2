import { type RequestHandler } from '@sveltejs/kit';
import { STRIPE_RETURN_ORIGIN, STRIPE_SECRET_KEY } from '$app/env/private';
import Stripe from 'stripe';
import type { TipCurrency } from '#lib/tips.ts';
import { parseTipAmount } from '#lib/server/tips.ts';

function isCurrency(value: string): value is TipCurrency {
	return value === 'thb' || value === 'usd' || value === 'gbp' || value === 'jpy';
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function checkoutOrigin(value: string, secretKey: string): string | null {
	try {
		const origin = new URL(value);
		const isLocalTest =
			(secretKey.startsWith('sk_test_') || secretKey.startsWith('rk_test_')) &&
			origin.protocol === 'http:' &&
			['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
		if (
			(origin.protocol !== 'https:' && !isLocalTest) ||
			origin.username ||
			origin.password ||
			origin.pathname !== '/' ||
			origin.search ||
			origin.hash
		) {
			return null;
		}
		return origin.origin;
	} catch {
		return null;
	}
}

export const POST: RequestHandler = async ({ request }) => {
	if (!STRIPE_SECRET_KEY) {
		return new Response(JSON.stringify({ error: 'Payment service is not configured.' }), { status: 503 });
	}

	const returnOrigin = checkoutOrigin(
		STRIPE_RETURN_ORIGIN ?? 'https://lucian.solutions',
		STRIPE_SECRET_KEY
	);
	if (!returnOrigin) {
		console.error('Invalid STRIPE_RETURN_ORIGIN configuration.');
		return new Response(JSON.stringify({ error: 'Payment service is not configured.' }), { status: 503 });
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return new Response(JSON.stringify({ error: 'Request body must be valid JSON.' }), { status: 400 });
	}

	if (!isRecord(body)) {
		return new Response(JSON.stringify({ error: 'Request body must be an object.' }), { status: 400 });
	}

	const { displayName, amount, currency, message } = body;
	if (
		typeof displayName !== 'string' ||
		(typeof amount !== 'string' && typeof amount !== 'number')
	) {
		return new Response(JSON.stringify({ error: 'Display name and amount are required.' }), { status: 400 });
	}

	if (typeof currency !== 'string' || !isCurrency(currency)) {
		return new Response(JSON.stringify({ error: 'Selected currency is not supported.' }), { status: 400 });
	}

	if (message !== undefined && typeof message !== 'string') {
		return new Response(JSON.stringify({ error: 'Message must be text.' }), { status: 400 });
	}

	const normalizedName = displayName.trim().replace(/\s+/g, ' ');
	const normalizedMessage = typeof message === 'string' ? message.trim() : '';
	if (!normalizedName || normalizedName.length > 100) {
		return new Response(JSON.stringify({ error: 'Display name must be between 1 and 100 characters.' }), { status: 400 });
	}
	if (normalizedMessage.length > 500) {
		return new Response(JSON.stringify({ error: 'Message must be 500 characters or fewer.' }), { status: 400 });
	}

	const selectedCurrency = currency;
	const amountMinor = parseTipAmount(String(amount), selectedCurrency);
	if (amountMinor === null) {
		return new Response(
			JSON.stringify({ error: 'Amount is outside the allowed range for the selected currency.' }),
			{ status: 400 }
		);
	}

	try {
		const stripe = new Stripe(STRIPE_SECRET_KEY);
		const metadata = { display_name: normalizedName, message: normalizedMessage };
		const session = await stripe.checkout.sessions.create({
			mode: 'payment',
			line_items: [
				{
					price_data: {
						currency: selectedCurrency,
						product_data: { name: 'Tip to Lucian Solutions' },
						unit_amount: amountMinor
					},
					quantity: 1
				}
			],
			metadata,
			payment_intent_data: {
				...(normalizedMessage ? { description: normalizedMessage } : {}),
				metadata
			},
			success_url: `${returnOrigin}/tip?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
			cancel_url: `${returnOrigin}/tip?checkout=cancelled`
		});

		if (!session.url) {
			console.error('Stripe Checkout session did not include a redirect URL.');
			return new Response(JSON.stringify({ error: 'Could not start checkout.' }), { status: 502 });
		}

		return new Response(JSON.stringify({ checkoutUrl: session.url }));
	} catch (error) {
		console.error('Failed to create Stripe Checkout session:', error);
		return new Response(JSON.stringify({ error: 'Could not start checkout.' }), { status: 502 });
	}
};
