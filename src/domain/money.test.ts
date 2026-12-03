import { describe, expect, it } from 'vitest';
import { discountPercent, formatMoney, monthlyPayment } from './money';

describe('money', () => {
  it('formats cents with Intl', () => {
    expect(formatMoney(20987, 'en-US', 'USD')).toBe('$209.87');
    expect(formatMoney(0, 'en-US', 'USD')).toBe('$0.00');
  });

  it('floors discount badges so they never overstate savings', () => {
    expect(discountPercent(2798, 3598)).toBe(22);
    expect(discountPercent(3498, 3998)).toBe(12); // 12.5% → "Save 12%", as in Figma
    expect(discountPercent(6998, undefined)).toBeNull();
    expect(discountPercent(5000, 4000)).toBeNull();
  });

  it('amortizes financing and handles 0% APR', () => {
    expect(monthlyPayment(20987, 17.5, 12)).toBe(1919);
    expect(monthlyPayment(12000, 0, 12)).toBe(1000);
    expect(monthlyPayment(0, 17.5, 12)).toBe(0);
  });
});
