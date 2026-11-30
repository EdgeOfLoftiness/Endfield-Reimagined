import { expect, test, vi } from 'vitest';
import { createGameData } from './gamedata';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

test('champions: champion-summary read once, with name, icon and roles', async () => {
  const f = vi.fn().mockResolvedValue(json([{ id: -1, name: 'None' }, { id: 103, name: 'Ahri', squarePortraitPath: '/lol-game-data/assets/v1/champion-icons/103.png', roles: ['mage'] }]));
  const game = createGameData(f);
  const a = await game.champions();
  await game.champions();
  expect(f).toHaveBeenCalledTimes(1);
  expect(f).toHaveBeenCalledWith('/lol-game-data/assets/v1/champion-summary.json');
  expect(a.get(103)).toEqual({ id: 103, name: 'Ahri', icon: '/lol-game-data/assets/v1/champion-icons/103.png', roles: ['mage'] });
  expect(a.has(-1)).toBe(false);
});

test('spells: summoner-spells read once, with modes', async () => {
  const f = vi.fn().mockResolvedValue(json([{ id: 4, name: 'Flash', iconPath: '/x/flash.png', gameModes: ['CLASSIC', 'ARAM'] }]));
  const game = createGameData(f);
  expect((await game.spells()).get(4)).toEqual({ id: 4, name: 'Flash', icon: '/x/flash.png', gameModes: ['CLASSIC', 'ARAM'] });
  await game.spells();
  expect(f).toHaveBeenCalledTimes(1);
  expect(f).toHaveBeenCalledWith('/lol-game-data/assets/v1/summoner-spells.json');
});

test('network failure becomes an empty map', async () => {
  const game = createGameData(vi.fn().mockRejectedValue(new TypeError('x')));
  expect((await game.champions()).size).toBe(0);
  expect((await game.spells()).size).toBe(0);
});

test('skin splash from the champion\'s splashPath, cached per champion', async () => {
  const champ = {
    skins: [
      { id: 40000, splashPath: '/a.jpg' },
      { id: 40067, splashPath: '/lol-game-data/assets/ASSETS/janna_67.jpg', chromas: [{ id: 40068 }] },
      { id: 40070, splashPath: '/t1.jpg', questSkinInfo: { tiers: [{ id: 40071, splashPath: '/t2.jpg' }] } },
    ],
  };
  const f = vi.fn().mockResolvedValue(json(champ));
  const game = createGameData(f);
  expect(await game.splash(40067)).toBe('/lol-game-data/assets/ASSETS/janna_67.jpg');
  expect(await game.splash(40000)).toBe('/a.jpg');
  expect(await game.splash(40068)).toBe('/lol-game-data/assets/ASSETS/janna_67.jpg');
  expect(await game.splash(40071)).toBe('/t2.jpg');
  expect(await game.splash(40999)).toBe('/a.jpg');
  expect(f).toHaveBeenCalledTimes(1);
  expect(f).toHaveBeenCalledWith('/lol-game-data/assets/v1/champions/40.json');
});

test('splash: skin 0, missing skin and network failure become null', async () => {
  const game = createGameData(vi.fn().mockRejectedValue(new TypeError('x')));
  expect(await game.splash(0)).toBeNull();
  expect(await game.splash(undefined)).toBeNull();
  expect(await game.splash(1001)).toBeNull();
});

