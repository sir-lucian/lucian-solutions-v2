import { STRIPE_SECRET_KEY } from '$app/env/private';
import Stripe from 'stripe';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const checkout = url.searchParams.get('checkout');
	if (checkout === 'cancelled') return { checkoutStatus: 'cancelled' as const };
	if (checkout !== 'success') return { checkoutStatus: null };

	const sessionId = url.searchParams.get('session_id');
	if (!STRIPE_SECRET_KEY || !sessionId || !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(sessionId)) {
		return { checkoutStatus: 'unverified' as const };
	}

	try {
		const stripe = new Stripe(STRIPE_SECRET_KEY);
		const session = await stripe.checkout.sessions.retrieve(sessionId);
		if (session.status === 'complete' && session.payment_status === 'paid') {
			return { checkoutStatus: 'paid' as const };
		}
		if (session.status === 'complete' && session.payment_status === 'unpaid') {
			return { checkoutStatus: 'pending' as const };
		}
		return { checkoutStatus: 'unverified' as const };
	} catch (error) {
		console.error('Failed to verify Stripe Checkout session:', error);
		return { checkoutStatus: 'unverified' as const };
	}
};
