import { describe, expect, it } from 'vitest';
import { catalogIndex as index } from '../test/fixtures';
import {
  createDefaultSystem,
  getActiveVariantId,
  getQuantity,
  lineKey,
  parseLineKey,
  sanitizeSystem,
  selectPlan,
  selectVariant,
  setQuantity,
  type SystemState,
} from './system';

const empty: SystemState = { quantities: {}, activeVariants: {}, planId: null };
const camV4 = index.productsById.get('wyze-cam-v4')!;

describe('line keys', () => {
  it('round-trips product and variant ids', () => {
    expect(parseLineKey(lineKey('wyze-cam-v4', 'grey'))).toEqual({ productId: 'wyze-cam-v4', variantId: 'grey' });
    expect(parseLineKey(lineKey('wyze-duo-cam-doorbell'))).toEqual({
      productId: 'wyze-duo-cam-doorbell',
      variantId: null,
    });
  });
});

describe('variant quantities (the brief’s key rule)', () => {
  it('tracks each color separately and keeps counts when switching color', () => {
    let state = setQuantity(index, empty, 'wyze-cam-v4', 'grey', 2);
    state = selectVariant(index, state, 'wyze-cam-v4', 'black');

    expect(getActiveVariantId(camV4, state)).toBe('black');
    expect(getQuantity(state, 'wyze-cam-v4', 'black')).toBe(0);
    expect(getQuantity(state, 'wyze-cam-v4', 'grey')).toBe(2);

    state = setQuantity(index, state, 'wyze-cam-v4', 'black', 1);
    expect(state.quantities).toEqual({ 'wyze-cam-v4/grey': 2, 'wyze-cam-v4/black': 1 });
  });

  it('defaults the active variant to the first color', () => {
    expect(getActiveVariantId(camV4, empty)).toBe('white');
  });
});

describe('setQuantity', () => {
  it('clamps to [0, maxQuantity] and drops zero lines', () => {
    let state = setQuantity(index, empty, 'wyze-duo-cam-doorbell', null, 99);
    expect(getQuantity(state, 'wyze-duo-cam-doorbell', null)).toBe(10);
    state = setQuantity(index, state, 'wyze-duo-cam-doorbell', null, -3);
    expect(state.quantities).not.toHaveProperty('wyze-duo-cam-doorbell');
  });

  it('cannot change a bundle-required item', () => {
    const state = createDefaultSystem(index);
    expect(setQuantity(index, state, 'wyze-sense-hub', null, 0)).toBe(state);
  });

  it('ignores unknown products and invalid variants without changing state', () => {
    expect(setQuantity(index, empty, 'nope', null, 1)).toBe(empty);
    expect(setQuantity(index, empty, 'wyze-cam-v4', 'purple', 1)).toBe(empty);
    expect(setQuantity(index, empty, 'wyze-cam-v4', null, 1)).toBe(empty);
  });

  it('returns the same reference when nothing changes (cheap re-render checks)', () => {
    const state = setQuantity(index, empty, 'wyze-duo-cam-doorbell', null, 1);
    expect(setQuantity(index, state, 'wyze-duo-cam-doorbell', null, 1)).toBe(state);
  });
});

describe('selectPlan', () => {
  it('selects, switches and clears the single plan', () => {
    let state = selectPlan(index, empty, 'cam-plus');
    expect(state.planId).toBe('cam-plus');
    state = selectPlan(index, state, 'cam-unlimited');
    expect(state.planId).toBe('cam-unlimited');
    expect(selectPlan(index, state, null).planId).toBeNull();
    expect(selectPlan(index, state, 'made-up')).toBe(state);
  });
});

describe('default system', () => {
  it('matches the Figma pre-populated review panel', () => {
    expect(createDefaultSystem(index)).toEqual({
      quantities: {
        'wyze-cam-v4/white': 1,
        'wyze-cam-pan-v3/white': 2,
        'wyze-sense-motion-sensor': 2,
        'wyze-sense-hub': 1,
        'wyze-microsd-256gb': 2,
      },
      activeVariants: {},
      planId: 'cam-unlimited',
    });
  });
});

describe('sanitizeSystem', () => {
  it('drops unknown ids, clamps quantities and re-adds required items', () => {
    const dirty: SystemState = {
      quantities: { 'wyze-cam-v4/grey': 50, 'ghost-product': 1, 'wyze-cam-v4/purple': 1, 'wyze-sense-hub': 7 },
      activeVariants: { 'wyze-cam-v4': 'black', 'wyze-cam-pan-v3': 'gold' },
      planId: 'retired-plan',
    };
    expect(sanitizeSystem(index, dirty)).toEqual({
      quantities: { 'wyze-cam-v4/grey': 10, 'wyze-sense-hub': 1 },
      activeVariants: { 'wyze-cam-v4': 'black' },
      planId: null,
    });
  });
});
