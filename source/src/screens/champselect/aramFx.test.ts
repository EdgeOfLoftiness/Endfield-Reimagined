import { expect, test } from 'vitest';
import { benchDiff, flights, type FlightSnapshot } from './aramFx';

const snap = (cells: Array<[number, number]>, bench: number[], cards: number[] = [], me = 0): FlightSnapshot => ({ me, cells, bench, cards });

test('bench between two sessions: who arrived and who left, in slot order', () => {
  expect(benchDiff([1, 2, 3], [2, 4, 5])).toEqual({ added: [4, 5], removed: [1, 3] });
  expect(benchDiff([], [7])).toEqual({ added: [7], removed: [] });
  expect(benchDiff([7], [])).toEqual({ added: [], removed: [7] });
  expect(benchDiff([1, 2], [2, 1])).toEqual({ added: [], removed: [] });
});

test('nothing changed (or only the card under the mouse): no flight', () => {
  const s = snap([[0, 0], [1, 5]], [9], [2, 3, 4]);
  expect(flights(s, s)).toEqual([]);
  expect(flights(s, snap([[0, 0], [1, 5]], [9], []))).toEqual([]);
});

test('chosen card: flies to my card and the leftovers fly to the bench', () => {
  const before = snap([[0, 0], [1, 0]], [], [2, 3, 4]);
  expect(flights(before, snap([[0, 3], [1, 0]], [2, 4]))).toEqual([
    { championId: 3, from: 'card:3', to: 'cell:0' },
    { championId: 2, from: 'card:2', to: 'bench:2' },
    { championId: 4, from: 'card:4', to: 'bench:4' },
  ]);
  expect(flights(before, snap([[0, 3], [1, 0]], []))).toEqual([{ championId: 3, from: 'card:3', to: 'cell:0' }]);
});

test('taking from the bench: the champion flies from the slot to the card and the old one flies back (me or an ally)', () => {
  expect(flights(snap([[0, 3], [1, 5]], [9, 8]), snap([[0, 9], [1, 5]], [3, 8]))).toEqual([
    { championId: 9, from: 'bench:9', to: 'cell:0' },
    { championId: 3, from: 'cell:0', to: 'bench:3' },
  ]);
  expect(flights(snap([[0, 3], [1, 5]], [9]), snap([[0, 3], [1, 9]], [5]))).toEqual([
    { championId: 9, from: 'bench:9', to: 'cell:1' },
    { championId: 5, from: 'cell:1', to: 'bench:5' },
  ]);
});

test('swap between allies: each portrait flies from one card to the other', () => {
  expect(flights(snap([[0, 3], [1, 5], [2, 7]], [9]), snap([[0, 5], [1, 3], [2, 7]], [9]))).toEqual([
    { championId: 5, from: 'cell:1', to: 'cell:0' },
    { championId: 3, from: 'cell:0', to: 'cell:1' },
  ]);
});

test('no known origin means no flight: cards of allies on the bench, reroll, the ally card on their own card', () => {
  expect(flights(snap([[0, 3], [1, 0]], []), snap([[0, 3], [1, 0]], [6, 7]))).toEqual([]);
  expect(flights(snap([[0, 3], [1, 0]], [], [3, 4]), snap([[0, 3], [1, 8]], [6], [3, 4]))).toEqual([]);
  expect(flights(snap([[0, 3]], []), snap([[0, 4]], [3]))).toEqual([{ championId: 3, from: 'cell:0', to: 'bench:3' }]);
  expect(flights(snap([[0, 0], [1, 0]], [], [2, 3]), snap([[0, 0], [1, 2]], [], [2, 3]))).toEqual([]);
  expect(flights(snap([[0, 3]], []), snap([[0, 3], [1, 5]], []))).toEqual([]);
});
