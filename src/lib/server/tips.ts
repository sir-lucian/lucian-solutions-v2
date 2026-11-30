export type TipCurrency = 'thb' | 'usd' | 'gbp' | 'jpy';

const currencyRules: Record<TipCurrency, { decimals: number; minimum: number; maximum: number }> = {
	thb: { decimals: 2, minimum: 2000, maximum: 500000 },
	usd: { decimals: 2, minimum: 100, maximum: 10000 },
	gbp: { decimals: 2, minimum: 100, maximum: 10000 },
	jpy: { decimals: 0, minimum: 100, maximum: 20000 }
};

export function parseTipAmount(amount: string, currency: TipCurrency): number | null {
	const { decimals, minimum, maximum } = currencyRules[currency];
	const value = amount.trim();
	const pattern = decimals === 0 ? /^\d+$/ : /^\d+(?:\.\d{1,2})?$/;
	if (!pattern.test(value)) return null;

	const [whole, fraction = ''] = value.split('.');
	const minorUnits = Number(whole) * 10 ** decimals + Number(fraction.padEnd(decimals, '0'));
	if (!Number.isSafeInteger(minorUnits) || minorUnits < minimum || minorUnits > maximum) {
		return null;
	}

	return minorUnits;
}
