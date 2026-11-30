import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';

describe('/tip/+page.svelte', () => {
	it('shows the selected currency symbol without including it in the amount', async () => {
		await render(Page, { data: { checkoutStatus: null } });
		const input = document.querySelector<HTMLInputElement>('input[name="amount"]');
		const form = document.querySelector<HTMLFormElement>('form');
		if (!input || !form) throw new Error('Tip form or amount input not found');
		const prefix = input?.parentElement?.querySelector('[aria-hidden="true"]');

		expect(prefix?.textContent).toBe('฿');
		for (const [currency, symbol] of [
			['USD', '$'],
			['GBP', '£'],
			['JPY', '¥'],
			['THB', '฿']
		]) {
			await page.getByRole('radio', { name: currency }).click();
			expect(prefix?.textContent).toBe(symbol);
			expect(input?.value).toBeTruthy();
			expect(new FormData(form).get('amount')).toBe(input.value);
		}
	});

	it('resets the amount to the new currency minimum even when it remains in range', async () => {
		await render(Page, { data: { checkoutStatus: null } });
		const amount = page.getByRole('spinbutton');

		await amount.fill('50');
		await page.getByRole('radio', { name: 'USD' }).click();
		await expect.element(amount).toHaveValue(1);

		await amount.fill('50');
		await page.getByRole('radio', { name: 'GBP' }).click();
		await expect.element(amount).toHaveValue(1);

		await page.getByRole('radio', { name: 'JPY' }).click();
		await expect.element(amount).toHaveValue(100);

		await amount.fill('150');
		await page.getByRole('radio', { name: 'THB' }).click();
		await expect.element(amount).toHaveValue(20);
	});
});
