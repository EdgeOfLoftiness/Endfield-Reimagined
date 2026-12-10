import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { prefs } from '../../shell/prefs';
import { Reveal } from '../../ui/Reveal';
import { CaseOpening, PREVIEW_CHEST, PREVIEW_ICONS, planOf, previewPlay } from './CaseOpening';
import { LEAD, OPEN_MS, REVEAL_PAUSE_MS, reelSpin, rng, sideOf, spinEnd, type Prize } from './spin';

let root: HTMLElement;

beforeEach(() => {
  vi.useFakeTimers();
  root = document.createElement('div');
  document.body.append(root);
});

afterEach(() => {
  act(() => render(null, root));
  root.remove();
  vi.useRealTimers();
  prefs.value = { ...prefs.value, motion: 'full' };
});

const legend: Prize = { name: 'Dark Cosmic Jhin', art: '/t/jhin.png', rank: 1 };
const shard: Prize = { name: 'Annie', art: '/t/annie.png', rank: -1, count: 2 };
const ROLL_MS = spinEnd(reelSpin(rng(1))) + REVEAL_PAUSE_MS;
const box = () => root.querySelector<HTMLElement>('.ef-case')!;
const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

test('the plan lands the reel on the best prize, beside what would have hurt most', () => {
  const plan = planOf([shard, legend], [{ art: '/t/a.png', rank: -1 }, { art: '/t/b.png', rank: 0 }], 4);
  expect(plan.order.map((p) => p.name)).toEqual(['Dark Cosmic Jhin', 'Annie']);
  expect(plan.at).toBe(LEAD + plan.spin.cells);
  expect(plan.strip[plan.at]).toEqual({ art: '/t/jhin.png', rank: 1 });
  expect(plan.strip[plan.at + sideOf(plan.spin)]!.rank).toBe(-1);
  expect(plan.strip[plan.at - sideOf(plan.spin)]!.rank).toBe(-1);
  const weak = planOf([shard], [{ art: '/t/a.png', rank: -1 }, { art: '/t/b.png', rank: 1 }], 4);
  expect(weak.strip[weak.at]).toEqual({ art: '/t/annie.png', rank: -1 });
  expect(weak.strip[weak.at + sideOf(weak.spin)]).toEqual({ symbol: '★', hot: true, rank: 3 });
  expect(weak.strip[weak.at - sideOf(weak.spin)]).toEqual({ art: '/t/b.png', rank: 1 });
  expect(planOf([shard, legend], ['/t/a.png'], 4).strip).toEqual(planOf([shard, legend], ['/t/a.png'], 4).strip);
  const myth = planOf([{ name: 'Mythic', art: '/t/m.png', rank: 2 }], ['/t/a.png'], 4);
  expect(myth.strip[myth.at]).toEqual({ symbol: '★', hot: true, rank: 3 });
  expect(myth.strip[myth.at + 1]!.hot).toBeFalsy();
  expect(myth.strip[myth.at - 1]!.hot).toBeFalsy();
  const hidden = planOf([{ name: 'Mythic', art: '/t/m.png', rank: 2 }], ['/t/a.png', '/t/b.png', '/t/c.png', '/t/d.png'], 4);
  expect(hidden.strip.some((c) => c.art === '/t/m.png')).toBe(false);
  const empty = planOf([], [], 4);
  expect(empty.strip[empty.at]!.symbol).toBe('✕');
});

test('a chest opens on its own, rolls the reel and shows what came out', () => {
  const onClose = vi.fn();
  act(() => render(<CaseOpening title="You received" name="Hextech Chest" chest="/t/chest.png" prizes={[shard, legend]} decoys={['/t/a.png', { art: '/t/b.png', rank: 1 }]} seed={11} onClose={onClose} />, root));
  expect(box().getAttribute('role')).toBe('dialog');
  expect(box().getAttribute('aria-label')).toBe('You received');
  expect(box().dataset.phase).toBe('open');
  expect(root.querySelector('.ef-cs-crate')!.getAttribute('src')).toBe('/t/chest.png');
  expect(root.querySelector('.ef-cs-name small')!.textContent).toBe('Opening');
  expect(root.querySelector('.ef-cs-name b')!.textContent).toBe('Hextech Chest');
  expect(root.querySelector('.ef-cs-needle')).not.toBeNull();
  expect([...root.querySelectorAll('.ef-cs-belt .ef-cs-cell')].every((c) => c.hasAttribute('data-rank'))).toBe(true);
  expect([...root.querySelectorAll('.ef-cs-belt .ef-cs-cell')].filter((c) => c.querySelector('img[src="/t/b.png"]')).every((c) => c.getAttribute('data-rank') === '1')).toBe(true);
  expect(root.querySelector('.ef-cs-reveal')).toBeNull();
  expect(root.querySelector('.ef-cs-hint')!.textContent).toBe('Click to skip');
  advance(OPEN_MS);
  expect(box().dataset.phase).toBe('roll');
  expect(root.querySelector('.ef-cs-track')!.hasAttribute('data-stopped')).toBe(false);
  advance(ROLL_MS - REVEAL_PAUSE_MS - 200);
  expect(box().dataset.phase).toBe('roll');
  expect(root.querySelector('.ef-cs-track')!.hasAttribute('data-stopped')).toBe(true);
  expect(root.querySelectorAll('.ef-cs-cell[data-won]')).toHaveLength(1);
  advance(REVEAL_PAUSE_MS + 210);
  expect(box().dataset.phase).toBe('reveal');
  expect(root.querySelector('.ef-cs-title')!.textContent).toBe('You received');
  expect([...root.querySelectorAll('.ef-cs-prize')].map((p) => p.textContent)).toEqual(['Dark Cosmic Jhin', 'Annie ×2']);
  expect([...root.querySelectorAll('.ef-cs-prize')].map((p) => p.getAttribute('data-rank'))).toEqual(['1', '-1']);
  expect(root.querySelector('.ef-cs-cell[data-won] img')!.getAttribute('src')).toBe('/t/jhin.png');
  expect(root.querySelector('.ef-cs-hint')).toBeNull();
  act(() => box().click());
  expect(onClose).not.toHaveBeenCalled();
  act(() => [...root.querySelectorAll('button')].find((b) => b.textContent === 'Continue')!.click());
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('a reroll shows its three shards; Escape skips to the result first and closes after', () => {
  const onClose = vi.fn();
  const mythic: Prize = { name: 'Ashen Knight Pyke', art: '/t/pyke.png', rank: 2 };
  act(() => render(<CaseOpening title="You received" name="Skin reroll" prizes={[mythic]} stake={['/t/1.png', '/t/2.png', '/t/3.png']} decoys={['/t/a.png', '/t/b.png']} seed={5} onClose={onClose} />, root));
  expect([...root.querySelectorAll('.ef-cs-shard img')].map((i) => i.getAttribute('src'))).toEqual(['/t/1.png', '/t/2.png', '/t/3.png']);
  expect(root.querySelector('.ef-cs-crate')).toBeNull();
  expect(root.querySelector('.ef-cs-name small')!.textContent).toBe('Rerolling');
  advance(OPEN_MS);
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(box().dataset.phase).toBe('reveal');
  expect(onClose).not.toHaveBeenCalled();
  expect(root.querySelector('.ef-cs-tray')!.getAttribute('data-count')).toBe('1');
  expect(root.querySelector('.ef-cs-prize')!.getAttribute('data-rank')).toBe('2');
  expect(root.querySelector('.ef-cs-cell[data-won] img')!.getAttribute('src')).toBe('/t/pyke.png');
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('an empty result says so', () => {
  act(() => render(<CaseOpening title="t" prizes={[]} seed={2} onClose={() => {}} />, root));
  act(() => box().click());
  expect(box().dataset.phase).toBe('reveal');
  expect(root.querySelector('.ef-cs-tray')).toBeNull();
  expect(root.querySelector('.ef-cs-empty')!.textContent).toBe('Nothing new this time.');
});

test('the reveal only rolls the reel with full motion; otherwise it shows the cards', () => {
  const items = [{ name: 'Annie', art: '/t/annie.png', count: 1, chase: false, rank: -1 }];
  act(() => render(<Reveal title="You received" chest="/t/chest.png" items={items} play={{}} onClose={() => {}} />, root));
  expect(root.querySelector('.ef-case')).not.toBeNull();
  expect(root.querySelector('.rlc-reveal')).toBeNull();
  act(() => render(null, root));
  prefs.value = { ...prefs.value, motion: 'reduced' };
  act(() => render(<Reveal title="You received" chest="/t/chest.png" items={items} play={{}} onClose={() => {}} />, root));
  expect(root.querySelector('.ef-case')).toBeNull();
  expect(root.querySelector('.rlc-reveal')).not.toBeNull();
});

test('the settings preview is made up from the seed alone', () => {
  const chest = previewPlay(7, false);
  expect(previewPlay(7, false)).toEqual(chest);
  expect(chest.decoys).toHaveLength(PREVIEW_ICONS.length);
  expect(chest.chest).toBe(PREVIEW_CHEST);
  expect(chest.stake).toEqual([]);
  expect(chest.prizes).toHaveLength(1);
  const reroll = previewPlay(7, true);
  expect(reroll.stake).toHaveLength(3);
  expect(reroll.chest).toBeUndefined();
});
