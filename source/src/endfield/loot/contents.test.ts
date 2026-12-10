import { afterEach, expect, test, vi } from 'vitest';
import { HEXTECH_ODDS, NO_ODDS, SKIN_ODDS, SOURCES, caseCatalog, caseOdds, entriesOf, kindOf, loadCaseContents, oddsOf, resetCaseContents, sampleContents, skinRank } from './contents';
import { rng } from './spin';

afterEach(() => {
  resetCaseContents();
  vi.unstubAllGlobals();
});

const artOf = (d: unknown): string => (typeof d === 'string' ? d : (d as { art: string }).art);

test('catalog entries come out of the game data, with skin rarities and without what chests never drop', () => {
  expect(skinRank('kEpic')).toBe(0);
  expect(skinRank('kUltimate')).toBe(3);
  expect(skinRank('kNoRarity')).toBe(-1);
  expect(entriesOf('ward', [{ wardImagePath: '/w/1.png' }, { wardImagePath: '' }, null, { other: 1 }], 'wardImagePath')).toEqual([{ art: '/w/1.png', rank: -1 }]);
  expect(entriesOf('champion', [{ squarePortraitPath: '/v1/champion-icons/-1.png' }, { squarePortraitPath: '/v1/champion-icons/1.png' }], 'squarePortraitPath')).toEqual([{ art: '/v1/champion-icons/1.png', rank: -1 }]);
  const skins = { 1000: { tilePath: '/s/base.jpg', isBase: true, rarity: 'kNoRarity' }, 1001: { tilePath: '/s/plain.jpg', rarity: 'kNoRarity' }, 1002: { tilePath: '/s/epic.jpg', rarity: 'kEpic' }, 1003: { tilePath: '/s/prestige.jpg', rarity: 'kMythic' }, 1004: { tilePath: '/s/ult.jpg', rarity: 'kUltimate' }, 1005: { tilePath: '/s/exalted.jpg', rarity: 'kExalted' } };
  expect(entriesOf('skin', skins, 'tilePath')).toEqual([
    { art: '/s/plain.jpg', rank: -1 },
    { art: '/s/epic.jpg', rank: 0 },
    { art: '/s/ult.jpg', rank: 3 },
  ]);
  expect(entriesOf('icon', 'nope', 'imagePath')).toEqual([]);
});

test('the reel is filled in the proportions of the drop rates once the catalog loads', async () => {
  expect(sampleContents(HEXTECH_ODDS, rng(1))).toEqual([]);
  const data: Record<string, unknown> = {
    [SOURCES[0]!.url]: Object.fromEntries(Array.from({ length: 300 }, (_, i) => [i, { tilePath: `/s/${i}.jpg`, rarity: i % 3 ? 'kEpic' : 'kNoRarity' }])),
    [SOURCES[1]!.url]: Array.from({ length: 100 }, (_, i) => ({ squarePortraitPath: `/c/${i}.png` })),
    [SOURCES[2]!.url]: Array.from({ length: 50 }, (_, i) => ({ wardImagePath: `/w/${i}.png` })),
    [SOURCES[3]!.url]: Array.from({ length: 50 }, (_, i) => ({ inventoryIcon: `/e/${i}.png` })),
  };
  const fetched = vi.fn(async (url: string) => (url in data ? new Response(JSON.stringify(data[url]), { status: 200 }) : Promise.reject(new Error('offline'))));
  vi.stubGlobal('fetch', fetched);
  loadCaseContents();
  loadCaseContents();
  await vi.waitFor(() => expect(caseCatalog.value.emote).toHaveLength(50));
  expect(fetched).toHaveBeenCalledTimes(SOURCES.length);
  expect(caseCatalog.value.icon).toEqual([]);
  const arts = sampleContents(HEXTECH_ODDS, rng(3), 2000).map(artOf);
  const share = (prefix: string) => arts.filter((a) => a.startsWith(prefix)).length / arts.length;
  expect(share('/s/')).toBeGreaterThan(0.46);
  expect(share('/s/')).toBeLessThan(0.58);
  expect(share('/c/')).toBeGreaterThan(0.21);
  expect(share('/c/')).toBeLessThan(0.31);
  expect(share('/w/')).toBeGreaterThan(0.08);
  expect(share('/e/')).toBeGreaterThan(0.07);
  expect(arts.some((a) => a.includes('currency'))).toBe(false);
  expect(sampleContents(SKIN_ODDS, rng(4), 60).every((d) => artOf(d).startsWith('/s/'))).toBe(true);
  const capsule = sampleContents({ ...NO_ODDS, champion: 60, blue: 40 }, rng(5), 400).map(artOf);
  expect(capsule.filter((a) => a.includes('currency_champion')).length).toBeGreaterThan(110);
  expect(capsule.filter((a) => a.startsWith('/c/')).length).toBeGreaterThan(190);
});

test('the drop rates of a chest are read from what the client says it can hold', () => {
  expect(kindOf({ lootId: 'WARDSKIN_RENTAL' })).toBe('ward');
  expect(kindOf({ lootId: 'CHAMPION_SKIN_RENTAL' })).toBe('skin');
  expect(kindOf({ lootId: 'CHAMPION_RENTAL' })).toBe('champion');
  expect(kindOf({ query: 'type = "EMOTE"' })).toBe('emote');
  expect(kindOf({ lootId: 'CURRENCY_cosmetic' })).toBe('orange');
  expect(kindOf({ lootId: 'CURRENCY_champion' })).toBe('blue');
  expect(kindOf({ lootId: 'x', label: 'Summoner Icon + 150 Orange Essence' })).toBe('icon');
  expect(kindOf({ lootId: 'CHEST_generic', label: 'Bonus chest' })).toBeNull();
  const odds = oddsOf({
    chanceToContain: [
      { lootId: 'CHAMPION_SKIN_RENTAL', dropRate: 50, children: [{ lootId: 'tier', dropRate: 1 }] },
      { lootId: 'group', label: 'Shards', dropRate: 40, children: [{ lootId: 'CHAMPION_RENTAL', dropRate: 3 }, { lootId: 'WARDSKIN_RENTAL', dropRate: 1 }, { lootId: 'none', dropRate: 0 }] },
      { lootId: 'CHEST_generic', dropRate: 10 },
      { lootId: 'STATSTONE', dropRate: 0 },
    ],
  });
  expect(odds).toEqual({ ...NO_ODDS, skin: 50, champion: 30, ward: 10 });
  expect(oddsOf({ chanceToContain: [{ lootId: 'CHEST_generic', dropRate: 10 }] })).toBeNull();
  expect(oddsOf([])).toBeNull();
  expect(oddsOf(null)).toBeNull();
});

test('a chest is asked for its drop rates once and a slow or failed answer falls back', async () => {
  const fetched = vi.fn(async (url: string) => (url === '/lol-loot/v1/loot-odds/CHEST_generic_OPEN' ? new Response(JSON.stringify({ chanceToContain: [{ lootId: 'CHAMPION_RENTAL', dropRate: 1 }] }), { status: 200 }) : new Response('', { status: 404 })));
  vi.stubGlobal('fetch', fetched);
  expect(await caseOdds('CHEST_generic_OPEN')).toEqual({ ...NO_ODDS, champion: 1 });
  expect(await caseOdds('CHEST_generic_OPEN')).toEqual({ ...NO_ODDS, champion: 1 });
  expect(fetched).toHaveBeenCalledTimes(1);
  expect(await caseOdds('CHEST_other_OPEN')).toBeNull();
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  expect(await caseOdds('CHEST_slow_OPEN', 20)).toBeNull();
});
