import { describe, expect, it } from 'vitest';
import { catalogIndex as index, createMemoryStorage } from '../test/fixtures';
import { loadSystem, saveSystem, serializeSystem, STORAGE_KEY } from './persistence';
import { createDefaultSystem, setQuantity } from './system';

describe('persistence', () => {
  it('restores exactly what was saved', () => {
    const storage = createMemoryStorage();
    const state = setQuantity(index, createDefaultSystem(index), 'wyze-cam-v4', 'grey', 3);
    expect(saveSystem(storage, state)).toBe(true);
    expect(loadSystem(storage, index)).toEqual(state);
  });

  it('stores configuration only — no prices or names', () => {
    const storage = createMemoryStorage();
    saveSystem(storage, createDefaultSystem(index), new Date('2026-12-03T12:00:00Z'));
    const saved = JSON.parse(storage.data.get(STORAGE_KEY)!);
    expect(saved).toMatchObject({ version: 1, savedAt: '2026-12-03T12:00:00.000Z' });
    expect(JSON.stringify(saved)).not.toMatch(/price|Wyze Cam/i);
  });

  it.each([
    ['corrupt JSON', '{not json'],
    ['wrong version', JSON.stringify({ version: 99, savedAt: '', system: {} })],
    ['wrong shape', JSON.stringify({ version: 1, savedAt: '', system: { quantities: 'lots' } })],
  ])('ignores %s instead of crashing', (_label, raw) => {
    expect(loadSystem(createMemoryStorage({ [STORAGE_KEY]: raw }), index)).toBeNull();
  });

  it('sanitizes a save made against an older catalog', () => {
    const raw = JSON.stringify({
      version: 1,
      savedAt: '2026-01-01T00:00:00Z',
      system: { quantities: { 'discontinued-cam': 2, 'wyze-cam-v4/white': 1 }, activeVariants: {}, planId: null },
    });
    expect(loadSystem(createMemoryStorage({ [STORAGE_KEY]: raw }), index)?.quantities).toEqual({
      'wyze-cam-v4/white': 1,
      'wyze-sense-hub': 1,
    });
  });

  it('reports failure when storage throws (private mode, quota)', () => {
    const storage = createMemoryStorage();
    storage.setItem = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
    expect(saveSystem(storage, createDefaultSystem(index))).toBe(false);
    expect(saveSystem(null, createDefaultSystem(index))).toBe(false);
  });

  it('serializes independently of key order', () => {
    const a = { quantities: { a: 1, b: 2 }, activeVariants: {}, planId: null };
    const b = { quantities: { b: 2, a: 1 }, activeVariants: {}, planId: null };
    expect(serializeSystem(a)).toBe(serializeSystem(b));
  });
});
