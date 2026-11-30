export enum TipCurrency {
	ThaiBaht = 'thb',
	USDollar = 'usd',
	BritishPound = 'gbp',
	JapaneseYen = 'jpy'
}

export interface StripeTip {
	displayName: string;
	amount: number;
	currency: TipCurrency;
	message?: string;
}

export function getArrayOfCurrencies(): TipCurrency[] {
	return Object.values(TipCurrency);
}