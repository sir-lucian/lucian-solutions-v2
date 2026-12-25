<script lang="ts">
	import { displayNumber } from '#lib/index.ts';
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ContainerGlassBlack from '#lib/components/containers/ContainerGlassBlack.svelte';
	import ButtonGlass from '#lib/components/buttons/ButtonGlass.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { twemojiAction } from '#lib/utils/twemoji.ts';
	import { fromAction } from 'svelte/attachments';
	import type { PageData } from './$types';
	import { getArrayOfCurrencies, TipCurrency, type StripeTip } from '#lib/tips.ts';
	import { HttpMethod, JSONStringifySafe } from '#lib';

	let { data }: { data: PageData } = $props();

	afterNavigate(() => {
		const { search, hash } = window.location;
		if (search) {
			void goto(hash ? resolve(`tip#${hash.slice(1)}`) : resolve('/tip'), {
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

	const currencyFlags: Record<TipCurrency, string> = {
		[TipCurrency.ThaiBaht]: '🇹🇭',
		[TipCurrency.USDollar]: '🇺🇸',
		[TipCurrency.BritishPound]: '🇬🇧',
		[TipCurrency.JapaneseYen]: '🇯🇵'
	};
	const currencySymbols: Record<TipCurrency, string> = {
		[TipCurrency.ThaiBaht]: '฿',
		[TipCurrency.USDollar]: '$',
		[TipCurrency.BritishPound]: '£',
		[TipCurrency.JapaneseYen]: '¥'
	};
	const minimumAmounts: Record<TipCurrency, number> = {
		[TipCurrency.ThaiBaht]: 20,
		[TipCurrency.USDollar]: 1,
		[TipCurrency.BritishPound]: 1,
		[TipCurrency.JapaneseYen]: 100
	};
	const maximumAmounts: Record<TipCurrency, number> = {
		[TipCurrency.ThaiBaht]: 5000,
		[TipCurrency.USDollar]: 100,
		[TipCurrency.BritishPound]: 100,
		[TipCurrency.JapaneseYen]: 20000
	};
	let currency: TipCurrency = $state(TipCurrency.ThaiBaht);
	let amount: number | undefined = $state();
	let minimumAmount = $derived(minimumAmounts[currency]);
	let maximumAmount = $derived(maximumAmounts[currency]);
	let submitting = $state(false);
	let errorMessage = $state('');

	function formatAmountOnBlur(event: FocusEvent) {
		const input = event.currentTarget;
		if (!(input instanceof HTMLInputElement) || !input.value) return;

		const value = Number(input.value);
		if (Number.isFinite(value)) input.value = Number(value.toFixed(2)).toString();
	}

	async function submitTip(event: SubmitEvent) {
		event.preventDefault();
		if (submitting) return;
		const form = event.currentTarget;
		if (!(form instanceof HTMLFormElement)) return;

		submitting = true;
		errorMessage = '';
		const data = new FormData(form);

		const checkoutPath: string = '/api/tip/checkout';
		const payload: StripeTip = {
			displayName: data.get('displayName') as string,
			amount: Number(data.get('amount')),
			currency: data.get('currency') as TipCurrency,
			message: data.get('message') as string | undefined
		};

		try {
			const response = await fetch(checkoutPath, {
				method: HttpMethod.Post,
				headers: { 'Content-Type': 'application/json' },
				body: JSONStringifySafe(payload)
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

<section class="content-section flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
	<ContainerGlassBlack class="mx-auto w-full max-w-lg lg:max-w-5xl">
		<div class="grid lg:grid-cols-2">
			<div class="relative hidden overflow-hidden lg:block">
				<img
					src="https://files.lucian.solutions/files/posts/2024/2025-01-01-01-1.png"
					alt=""
					class="absolute inset-0 h-full w-full object-cover"
				/>
				<img
					src="https://files.lucian.solutions/files/posts/2024/2025-01-01-01-2.png"
					alt=""
					class="tip-image-fade absolute inset-0 h-full w-full object-cover"
				/>
				<div
					class="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent from-80% to-black/80"
				></div>
			</div>
			<form
				method="POST"
				action="/api/tip/checkout"
				class="flex flex-col gap-6 p-6 text-white sm:p-8"
				onsubmit={submitTip}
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
						<i class="fa-solid fa-circle-check me-2" aria-hidden="true"></i>Thank you for investing in Lucian Solutions!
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
						<i class="fa-solid fa-circle-info me-2" aria-hidden="true"></i>You left checkout. If you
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
					<div
						class="flex rounded-xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-md transition-colors focus-within:border-white/50 focus-within:ring-2 focus-within:ring-white/30"
					>
						<span
							aria-hidden="true"
							class="flex items-center rounded-l-xl border-r border-white/20 px-4 text-2xl"
							>{currencySymbols[currency]}</span
						>
						<input
							type="number"
							name="amount"
							min={minimumAmount}
							max={maximumAmount}
							bind:value={amount}
							onblur={formatAmountOnBlur}
							placeholder="0.00"
							step={currency === 'jpy' ? 1 : 0.01}
							required
							class="min-w-0 flex-1 rounded-r-xl bg-transparent px-4 py-3 text-2xl text-white placeholder:text-white/60 focus:outline-none"
						/>
					</div>
					<span class="text-white/70 text-xs">
						Allowed: {displayNumber(minimumAmount)} – {displayNumber(maximumAmount)}
						{currency.toUpperCase()}
					</span>
				</label>

				<fieldset class="flex flex-col gap-2 text-sm font-medium">
					<legend class="mb-2 uppercase"><i class="fas fa-coins me-1"></i>Currency</legend>
					<div class="grid grid-cols-2 gap-3">
						{#each getArrayOfCurrencies() as option (option)}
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
								<span aria-hidden="true" {@attach fromAction(twemojiAction)}>{currencyFlags[option]}</span>
								{option.toUpperCase()}
							</label>
						{/each}
					</div>
				</fieldset>

				<label class="flex flex-col gap-2 text-sm font-medium">
					<span class="uppercase"><i class="fas fa-message me-1"></i>Message <span class="text-white/60 text-xs">(optional)</span></span>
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
						class="btn w-full border-base-content! bg-base-content! font-bold text-nowrap text-black! uppercase disabled:cursor-not-allowed disabled:opacity-60"
					>
						<i class="fa-solid fa-credit-card"></i>{submitting ? 'Opening checkout...' : 'Checkout'}
					</ButtonGlass>
					<a
						class="text-sm text-base-content decoration-base-content underline-offset-4 transition-colors hover:underline"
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

<section id="footer">
	<Footer />
</section>

<style>
	.tip-image-fade {
		animation: tip-image-fade 20s linear infinite;
	}

	@keyframes tip-image-fade {
		0%,
		42.5% {
			opacity: 0;
		}
		50%,
		92.5% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.tip-image-fade {
			animation: none;
			opacity: 0;
		}
	}
</style>