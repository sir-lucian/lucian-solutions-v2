<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ContainerGlassBlack from '#lib/components/containers/ContainerGlassBlack.svelte';
	import ButtonGlass from '#lib/components/buttons/ButtonGlass.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { twemojiAction } from '#lib/utils/twemoji.ts';
	import type { PageData } from './$types';

	export let data: PageData;

	afterNavigate(() => {
		const url = new URL(window.location.href);
		if (url.search) {
			url.search = '';
			void goto(url.hash ? resolve(`tip#${url.hash.slice(1)}`) : resolve('/tip'), {
				state: page.state,
				shallow: true,
				replace: true
			}).catch((error) => {
				console.error('Failed to clear checkout query parameters:', error);
			});
		}
	});

	export function sanitizedDisplayName(name: string): string {
		if (!name.trim()) return '';
		return name
			.trim()
			.replace(/\s+/g, ' ')
			.replace(/[^a-z0-9 ]/gi, '');
	}

	type Currency = 'thb' | 'usd' | 'gbp' | 'jpy';
	const currencies: Currency[] = ['thb', 'usd', 'gbp', 'jpy'];
	const currencyFlags: Record<Currency, string> = {
		thb: '🇹🇭',
		usd: '🇺🇸',
		gbp: '🇬🇧',
		jpy: '🇯🇵'
	};
	const minimumAmounts: Record<Currency, number> = {
		thb: 20,
		usd: 1,
		gbp: 1,
		jpy: 100
	};
	const maximumAmounts: Record<Currency, number> = {
		thb: 5000,
		usd: 100,
		gbp: 100,
		jpy: 20000
	};
	let currency: Currency = 'thb';
	$: minimumAmount = minimumAmounts[currency];
	$: maximumAmount = maximumAmounts[currency];
	let submitting = false;
	let errorMessage = '';

	async function submitTip(event: SubmitEvent) {
		if (submitting) return;
		const form = event.currentTarget;
		if (!(form instanceof HTMLFormElement)) return;

		submitting = true;
		errorMessage = '';
		const data = new FormData(form);

		try {
			const response = await fetch('/api/tip/checkout', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					displayName: data.get('displayName'),
					amount: data.get('amount'),
					currency: data.get('currency'),
					message: data.get('message')
				})
			});
			const result: unknown = await response.json();
			if (!response.ok) {
				errorMessage =
					typeof result === 'object' &&
					result !== null &&
					'error' in result &&
					typeof result.error === 'string'
						? result.error
						: 'Could not start checkout. Please try again.';
				return;
			}
			if (
				typeof result !== 'object' ||
				result === null ||
				!('checkoutUrl' in result) ||
				typeof result.checkoutUrl !== 'string'
			) {
				errorMessage = 'Could not start checkout. Please try again.';
				return;
			}
			window.location.assign(result.checkoutUrl);
		} catch (error) {
			console.error('Failed to start checkout:', error);
			errorMessage = 'Could not start checkout. Please try again.';
		} finally {
			submitting = false;
		}
	}
</script>

<SEO title="Tip" description="Support the work of Lucian Solutions" />

<section class="content-section flex min-h-screen items-center justify-center px-4 py-16">
	<ContainerGlassBlack class="mx-auto w-full max-w-lg lg:max-w-5xl">
		<div class="grid lg:grid-cols-2">
			<div class="relative hidden overflow-hidden lg:block">
				<img
					src="https://files.lucian.solutions/files/posts/2024/2025-01-01-01-1.png"
					alt=""
					class="absolute inset-0 h-full w-full object-cover"
				/>
				<div
					class="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent from-80% to-black/80"
				></div>
			</div>
			<form
				method="POST"
				action="/api/tip/checkout"
				class="flex flex-col gap-6 p-6 text-white sm:p-8"
				on:submit|preventDefault={submitTip}
			>
				<div class="text-center">
					<h1 class="text-3xl font-bold uppercase"><i class="fa fa-coffee me-2"></i>Leave a Tip</h1>
					<p class="mt-2 text-sm text-white/70">Support the work of Lucian Solutions</p>
				</div>

				{#if data.checkoutStatus === 'paid'}
					<p
						role="status"
						class="rounded-xl border border-white/20 bg-white/10 p-4 text-sm text-green-500"
					>
						<i class="fa-solid fa-circle-check me-2" aria-hidden="true"></i>Thank you! Your tip has
						been paid.
					</p>
				{:else if data.checkoutStatus === 'pending'}
					<p
						role="status"
						class="rounded-xl border border-white/20 bg-white/10 p-4 text-sm text-[#D3AF37]"
					>
						<i class="fa-solid fa-clock me-2" aria-hidden="true"></i>Your payment is processing and
						has not yet been confirmed.
					</p>
				{:else if data.checkoutStatus === 'cancelled'}
					<p
						role="status"
						class="rounded-xl border border-white/20 bg-white/10 p-4 text-sm text-[#D3AF37]"
					>
						<i class="fa-solid fa-circle-info me-2" aria-hidden="true"></i>You left Checkout. If you
						already paid, please check your payment before trying again.
					</p>
				{:else if data.checkoutStatus === 'unverified'}
					<p
						role="status"
						class="rounded-xl border border-white/20 bg-white/10 p-4 text-sm text-[#D3AF37]"
					>
						<i class="fa-solid fa-triangle-exclamation me-2" aria-hidden="true"></i>We could not
						confirm your payment status. Please check your payment before trying again.
					</p>
				{/if}

				<label class="flex flex-col gap-2 text-sm font-medium">
					<span class="uppercase"><i class="fas fa-signature me-1"></i>Display Name</span>
					<input
						type="text"
						name="displayName"
						placeholder="Your display name"
						required
						maxlength="100"
						class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-lg backdrop-blur-md transition-colors placeholder:text-white/60 focus:border-white/50 focus:ring-2 focus:ring-white/30 focus:outline-none"
					/>
				</label>

				<label class="flex flex-col gap-2 text-sm font-medium">
					<span class="uppercase"><i class="fas fa-hashtag me-1"></i>Amount</span>
					<input
						type="number"
						name="amount"
						min={minimumAmount}
						max={maximumAmount}
						step={currency === 'jpy' ? 1 : 0.01}
						required
						class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-lg backdrop-blur-md transition-colors placeholder:text-white/60 focus:border-white/50 focus:ring-2 focus:ring-white/30 focus:outline-none"
					/>
					<span class="text-white/70">
						Allowed: {minimumAmount}–{maximumAmount}
						{currency.toUpperCase()}
					</span>
				</label>

				<fieldset class="flex flex-col gap-2 text-sm font-medium">
					<legend class="mb-2 uppercase"><i class="fas fa-coins me-1"></i>Currency</legend>
					<div class="grid grid-cols-2 gap-3">
						{#each currencies as option (option)}
							<label
								class={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium text-white shadow-lg backdrop-blur-md transition-all duration-300 focus-within:ring-2 focus-within:ring-white/50 hover:bg-white/20 ${
									currency === option
										? 'border-white/50 bg-white/20'
										: 'border-white/20 bg-white/10'
								}`}
							>
								<input
									type="radio"
									name="currency"
									value={option}
									bind:group={currency}
									class="sr-only"
								/>
								<span aria-hidden="true" use:twemojiAction>{currencyFlags[option]}</span>
								{option.toUpperCase()}
							</label>
						{/each}
					</div>
				</fieldset>

				<label class="flex flex-col gap-2 text-sm font-medium">
					<span class="uppercase"><i class="fas fa-message me-1"></i>Message <span class="text-white/60">(optional)</span></span>
					<textarea
						name="message"
						placeholder="Write a message"
						rows="4"
						maxlength="500"
						class="w-full resize-y rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-lg backdrop-blur-md transition-colors placeholder:text-white/60 focus:border-white/50 focus:ring-2 focus:ring-white/30 focus:outline-none"
					></textarea>
				</label>
				<p class="text-sm text-white/70">
					Your display name and message are stored with your payment in Stripe.
				</p>

				{#if errorMessage}
					<p role="alert" class="text-sm text-red-500">
						<i class="fa-solid fa-circle-exclamation me-2" aria-hidden="true"></i>{errorMessage}
					</p>
				{/if}

				<div class="flex flex-col items-center gap-3">
					<ButtonGlass
						type="submit"
						disabled={submitting}
						class="btn w-full border-[#D3AF37]! bg-[#D3AF37]! font-bold text-nowrap text-black! uppercase hover:border-[#BE9E32]! hover:bg-[#BE9E32]! disabled:cursor-not-allowed disabled:opacity-60"
					>
						<i class="fa-solid fa-credit-card"></i>{submitting ? 'Opening checkout...' : 'Checkout'}
					</ButtonGlass>
					<a
						class="text-sm text-[#D3AF37] decoration-[#D3AF37] underline-offset-4 transition-colors hover:underline"
						href="https://ko-fi.com/sirlucian"
						target="_blank"
						rel="noopener noreferrer"
					>
						Tip on Ko-fi directly<i
							class="fa-solid fa-arrow-up-right-from-square ms-2"
							aria-hidden="true"
						></i>
					</a>
				</div>
			</form>
		</div>
	</ContainerGlassBlack>
</section>
