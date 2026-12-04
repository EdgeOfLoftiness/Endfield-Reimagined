import { afterEach, expect, test, vi } from 'vitest';
import { PERKS } from '../test/rofl';
import { kindTotals, parseStatDescs, runeInfos, runeYields, selfHeal } from './runes';

afterEach(() => vi.unstubAllGlobals());

test('each end-of-game line of a rune becomes a typed value; broken time lines that reuse a value are dropped', () => {
  expect(parseStatDescs(8008, PERKS[0]!.endOfGameStatDescs)).toEqual([{ label: 'Damage Dealt', vars: [2], kind: 'damage', unit: '' }]);
  expect(parseStatDescs(8214, PERKS[1]!.endOfGameStatDescs).map((p) => p.kind)).toEqual(['damage', 'shield']);
  expect(parseStatDescs(8463, PERKS[2]!.endOfGameStatDescs)[0]!.kind).toBe('allyHeal');
  expect(parseStatDescs(8446, PERKS[3]!.endOfGameStatDescs)[0]!.kind).toBe('structure');
  expect(parseStatDescs(8232, PERKS[4]!.endOfGameStatDescs)).toEqual([{ label: 'Total time active', vars: [1, 2], kind: 'time', unit: 's' }]);
  expect(parseStatDescs(9111, PERKS[5]!.endOfGameStatDescs).map((p) => p.kind)).toEqual(['heal', 'gold']);
  expect(parseStatDescs(8473, PERKS[6]!.endOfGameStatDescs)[0]!.kind).toBe('mitigation');
  expect(parseStatDescs(8429, PERKS[7]!.endOfGameStatDescs).map((p) => [p.kind, p.unit])).toEqual([
    ['other', '%'],
    ['other', ''],
  ]);
  expect(parseStatDescs(8224, PERKS[8]!.endOfGameStatDescs).map((p) => p.kind)).toEqual(['time', 'other']);
  expect(parseStatDescs(8226, PERKS[9]!.endOfGameStatDescs).map((p) => p.kind)).toEqual(['mana', 'mana']);
});

test('the values come from perkNVarM of the match stats and are set against what they feed', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json(PERKS)));
  const info = await runeInfos();
  const st = {
    perk0: 8214,
    perk0Var1: 900,
    perk0Var2: 1500,
    perk1: 8226,
    perk1Var1: 250,
    perk1Var2: 1200,
    perk2: 8232,
    perk2Var1: 4,
    perk2Var2: 30,
    perk3: 9111,
    perk3Var1: 600,
    perk3Var2: 150,
    perk4: 9999,
    totalDamageDealtToChampions: 9000,
    totalHeal: 3000,
    totalHealsOnTeammates: 1800,
    totalDamageShieldedOnTeammates: 5000,
    goldEarned: 10000,
  };
  const yields = runeYields(st, info);
  expect(yields.map((y) => y.name)).toEqual(['Summon Aery', 'Manaflow Band', 'Waterwalking', 'Triumph']);
  expect(yields[2]!.parts[0]!.value).toBe(270);
  expect(selfHeal(st)).toBe(1200);
  const totals = kindTotals([{ yields, st }]);
  expect(totals.find((t) => t.kind === 'damage')).toEqual({ kind: 'damage', value: 900, base: 9000, share: 0.1 });
  expect(totals.find((t) => t.kind === 'heal')).toEqual({ kind: 'heal', value: 600, base: 1200, share: 0.5 });
  expect(totals.find((t) => t.kind === 'shield')!.share).toBeCloseTo(0.3);
  expect(totals.find((t) => t.kind === 'gold')!.share).toBeCloseTo(0.015);
  expect(totals.find((t) => t.kind === 'mana')).toEqual({ kind: 'mana', value: 1450, base: null, share: null });
});
