import { describe, expect, it } from 'vitest';
import { catalogIndex as index } from '../test/fixtures';
import { getReviewGroups, getSelectedCount, getTotals } from './selectors';
import { createDefaultSystem, setQuantity, type SystemState } from './system';

const seeded = createDefaultSystem(index);

describe('getSelectedCount', () => {
  it('counts distinct products per step, matching the design', () => {
    expect(getSelectedCount(index, seeded, 'cameras')).toBe(2);
    expect(getSelectedCount(index, seeded, 'plan')).toBe(1);
    expect(getSelectedCount(index, seeded, 'sensors')).toBe(2);
    expect(getSelectedCount(index, seeded, 'protection')).toBe(1);
  });

  it('counts a product once even when several colors are chosen', () => {
    const state = setQuantity(index, seeded, 'wyze-cam-v4', 'black', 3);
    expect(getSelectedCount(index, state, 'cameras')).toBe(2);
  });
});

describe('getReviewGroups', () => {
  it('orders groups Cameras → Sensors → Accessories → Plan', () => {
    expect(getReviewGroups(index, seeded).map((group) => group.step.reviewLabel)).toEqual([
      'Cameras',
      'Sensors',
      'Accessories',
      'Plan',
    ]);
  });

  it('shows every variant with a count as its own line, labelled only when needed', () => {
    const state = setQuantity(index, seeded, 'wyze-cam-v4', 'black', 2);
    const cameraLines = getReviewGroups(index, state)[0]!.lines;
    expect(cameraLines.map((line) => line.key)).toEqual([
      'wyze-cam-v4/white',
      'wyze-cam-v4/black',
      'wyze-cam-pan-v3/white',
    ]);
    const labels = cameraLines.map((line) => (line.kind === 'product' ? line.variantLabel : null));
    expect(labels).toEqual(['White', 'Black', null]);
  });

  it('multiplies line prices by quantity', () => {
    const pan = getReviewGroups(index, seeded)[0]!.lines[1]!;
    expect(pan).toMatchObject({ quantity: 2, price: 6996, compareAtPrice: 7996 });
  });
});

describe('getTotals', () => {
  it('computes the seeded totals (savings and financing match the Figma)', () => {
    expect(getTotals(index, seeded)).toEqual({
      itemsTotal: 19988,
      itemCount: 8,
      planTotal: 999,
      shippingTotal: 0,
      total: 20987, // $209.87 — see README: Figma's Pan v3 line disagrees with its card price
      compareAtTotal: 26079,
      savings: 5092, // "You’re saving $50.92" ✓
      monthlyPayment: 1919, // "as low as $19.19/mo" ✓ (12 months, 17.5% APR)
      isEmpty: false,
    });
  });

  it('treats a system with only required items as empty, with nothing to pay', () => {
    const onlyHub: SystemState = { quantities: { 'wyze-sense-hub': 1 }, activeVariants: {}, planId: null };
    expect(getTotals(index, onlyHub)).toEqual({
      itemsTotal: 0,
      itemCount: 0,
      planTotal: 0,
      shippingTotal: 0,
      total: 0,
      compareAtTotal: 0,
      savings: 0,
      monthlyPayment: 0,
      isEmpty: true,
    });
  });
});
