/** Money helpers. Every amount in the app is integer cents. */

const formatters = new Map<string, Intl.NumberFormat>();

export function formatMoney(cents: number, locale: string, currency: string): string {
  const key = `${locale}|${currency}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: 'currency', currency });
    formatters.set(key, formatter);
  }
  return formatter.format(cents / 100);
}

/** "Save 22%" — floored so we never overstate a discount. */
export function discountPercent(price: number, compareAtPrice: number | undefined): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.floor(((compareAtPrice - price) / compareAtPrice) * 100);
}

/**
 * Standard amortized monthly payment, used for the "as low as $X/mo" financing hint.
 * In production this quote would come from the financing provider.
 */
export function monthlyPayment(principalCents: number, aprPercent: number, termMonths: number): number {
  if (principalCents <= 0) return 0;
  const rate = aprPercent / 100 / 12;
  if (rate === 0) return Math.round(principalCents / termMonths);
  return Math.round((principalCents * rate) / (1 - (1 + rate) ** -termMonths));
}
