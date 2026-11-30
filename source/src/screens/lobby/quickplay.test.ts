import { expect, test } from 'vitest';
import { normalizeSlots, pagePerks, quickPlayProblem, spellsFor, withChampion, withPosition, type Slot } from './QuickPlay';

const slot = (o: Partial<Slot>): Slot => ({ championId: 0, skinId: 0, positionPreference: 'UNSELECTED', perks: '', spell1: 4, spell2: 14, ...o });

test('spells follow the role like in the client: jungle puts Smite in place of the non-Flash one; leaving swaps back to the one of the role', () => {
  expect(spellsFor('JUNGLE', 4, 14)).toEqual([4, 11]);
  expect(spellsFor('JUNGLE', 6, 4)).toEqual([11, 4]);
  expect(spellsFor('TOP', 4, 11)).toEqual([4, 12]);
  expect(spellsFor('BOTTOM', 4, 11)).toEqual([4, 7]);
  expect(spellsFor('MIDDLE', 4, 14)).toEqual([4, 14]);
});

test('a repeated role swaps the slots; a repeated champion swaps the champions; default skin', () => {
  const two = normalizeSlots([slot({ positionPreference: 'TOP', championId: 1 }), slot({ positionPreference: 'MIDDLE', championId: 2 })]);
  const p = withPosition(two, 0, 'MIDDLE');
  expect(p.map((s) => s.positionPreference)).toEqual(['MIDDLE', 'TOP']);
  const c = withChampion(two, 1, 1, '{"perkIds":[]}');
  expect(c.map((s) => s.championId)).toEqual([2, 1]);
  expect(c[1].skinId).toBe(1000);
  expect(c[1].perks).toBe('{"perkIds":[]}');
  expect(normalizeSlots(undefined)).toHaveLength(2);
});

test('a new slot with spells 0 gets Flash and the role spell when the champion is picked', () => {
  const two = normalizeSlots([slot({ positionPreference: 'JUNGLE', spell1: 0, spell2: 0 }), slot({ positionPreference: 'BOTTOM', spell1: 0, spell2: 0 })]);
  const c = withChampion(two, 0, 64, '');
  expect([c[0].spell1, c[0].spell2]).toEqual([4, 11]);
  expect([c[1].spell1, c[1].spell2]).toEqual([4, 7]);
});

test('Quick Play restriction becomes text; a missing role lists the roles', async () => {
  const { setLocale } = await import('../../i18n');
  setLocale('en_US');
  expect(quickPlayProblem([], [])).toBeNull();
  expect(quickPlayProblem([{ restrictionCode: 'PlayerLevelRestriction' }], [])).toBeNull();
  expect(quickPlayProblem([{ restrictionCode: 'QPPlayerScarcePositionCoverageRestriction' }], ['UTILITY'])).toBe('One slot needs a position in short supply: Support');
});

test('a rune page becomes the same JSON text the client stores in the slot', () => {
  expect(pagePerks({ selectedPerkIds: [8112, 8126], primaryStyleId: 8100, subStyleId: 8300 })).toBe('{"perkIds":[8112,8126],"perkStyle":8100,"perkSubStyle":8300}');
});
