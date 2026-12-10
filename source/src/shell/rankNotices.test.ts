import { afterEach, expect, test, vi } from 'vitest';
import { celebrations, closeCelebration, resetCelebrations } from './celebrations';
import { enabled } from './layer';
import { ceremonyOf, closeCeremony, closeToast, noticeId, previewRank, previewRankNotice, previousTier, rankCeremonies, rankToasts, resetRankNotices, routeRankNotices, toastOf, type RankNotification } from './rankNotices';

afterEach(() => {
  enabled.value = false;
  resetRankNotices();
  resetCelebrations();
});

const tick = () => new Promise((r) => setTimeout(r, 0));

function riot() {
  const shown: unknown[] = [];
  const removed: unknown[] = [];
  const toasted: unknown[] = [];
  const vignettes = { add: (e: unknown) => (shown.push(e), e), remove: (e: unknown) => void removed.push(e) };
  const toasts = { add: (e: unknown) => (toasted.push(e), e) };
  return { api: { getVignetteCelebrationManager: () => vignettes, getToastCelebrationManager: () => toasts }, vignettes, toasts, shown, removed, toasted };
}

function emblem(tier: string): HTMLElement {
  const box = document.createElement('div');
  const el = document.createElement('lol-regalia-emblem-element');
  el.setAttribute('ranked-tier', tier);
  box.append(el);
  return box;
}

const promoted: RankNotification = { id: 7, notifyReason: 'LEAGUE_PROMOTED', displayType: 'VIGNETTE', queueType: 'RANKED_SOLO_5x5', tier: 'PLATINUM', division: 'IV', leaguePoints: 0 };

test('a tier promotion names the tier it came from; a division step or the first tier does not', () => {
  expect(previousTier('PLATINUM', 'IV')).toBe('GOLD');
  expect(previousTier('PLATINUM', 'II')).toBeNull();
  expect(previousTier('MASTER', 'NA')).toBe('DIAMOND');
  expect(previousTier('IRON', 'IV')).toBeNull();
  expect(ceremonyOf(promoted)).toEqual({ kind: 'promoted', tier: 'PLATINUM', division: 'IV', queueType: 'RANKED_SOLO_5x5', from: 'GOLD', leaguePoints: 0 });
  expect(ceremonyOf({ ...promoted, notifyReason: 'COMPLETED_PROVISIONALS', division: 'II', leaguePoints: 45 })).toMatchObject({ kind: 'placed', from: null, leaguePoints: 45 });
});

test('only promotions and placements of the Summoner’s Rift ranked queues get the Endfield ceremony', () => {
  expect(ceremonyOf({ ...promoted, notifyReason: 'LEAGUE_REWARD' })).toBeNull();
  expect(ceremonyOf({ ...promoted, queueType: 'JADE_RANKED_SOLO_5x5' })).toBeNull();
  expect(ceremonyOf({ ...promoted, queueType: 'CHERRY' })).toBeNull();
  expect(ceremonyOf({ ...promoted, tier: 'NONE' })).toBeNull();
  expect(ceremonyOf(null)).toBeNull();
  expect(noticeId('leagues-notification-7')).toBe('7');
  expect(noticeId('honor-vignette')).toBeNull();
  expect(noticeId(Symbol('x'))).toBeNull();
});

test('a rank toast is recognised by Riot’s rank emblem and keeps Riot’s own texts', () => {
  expect(toastOf({ data: { title: 'Promoted to Platinum III', details: 'Ranked Solo/Duo', iconElement: emblem('PLATINUM'), isMuted: false } })).toEqual({ tier: 'PLATINUM', title: 'Promoted to Platinum III', details: 'Ranked Solo/Duo', muted: false });
  expect(toastOf({ data: { title: 'Demoted to Gold I', details: '', iconElement: emblem('gold'), isMuted: true } })).toMatchObject({ tier: 'GOLD', muted: true });
  expect(toastOf({ data: { title: 'Reward', details: '', iconElement: document.createElement('img') } })).toBeNull();
  expect(toastOf({ data: { title: 'Seeded', iconElement: emblem('NONE') } })).toBeNull();
  expect(toastOf({ data: { title: 'No icon' } })).toBeNull();
});

test('with the layer on, Riot’s promotion vignette becomes the Endfield ceremony and Riot still acknowledges it', async () => {
  enabled.value = true;
  const r = riot();
  const find = vi.fn(async () => promoted);
  const ack = vi.fn(async () => undefined);
  expect(routeRankNotices(r.api, { find, ack })).toBe(2);
  expect(routeRankNotices(r.api, { find, ack })).toBe(0);
  const onRemove = vi.fn();
  const entry = {
    id: 'leagues-notification-7',
    onClick(this: unknown) {
      r.vignettes.remove(this);
    },
    onRemove,
  };
  const onClick = vi.spyOn(entry, 'onClick');
  expect(r.vignettes.add(entry)).toBe(entry);
  await tick();
  expect(find).toHaveBeenCalledWith('7');
  expect(r.shown).toEqual([]);
  expect(rankCeremonies.value).toMatchObject([{ kind: 'promoted', tier: 'PLATINUM', from: 'GOLD', preview: false }]);
  closeCeremony(rankCeremonies.value[0]!.key);
  expect(rankCeremonies.value).toEqual([]);
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(onRemove).toHaveBeenCalledTimes(1);
  expect(r.removed).toEqual([]);
  expect(ack).not.toHaveBeenCalled();
});

test('a vignette Riot cannot acknowledge itself is acknowledged by the layer', async () => {
  enabled.value = true;
  const r = riot();
  const ack = vi.fn(async () => undefined);
  routeRankNotices(r.api, { find: async () => promoted, ack });
  r.vignettes.add({ id: 'leagues-notification-7' });
  await tick();
  closeCeremony(rankCeremonies.value[0]!.key);
  expect(ack).toHaveBeenCalledWith('7');
});

test('everything else stays with Riot: other vignettes, unknown notifications, failed lookups and the layer off', async () => {
  const r = riot();
  let on = true;
  let found: RankNotification | null = { ...promoted, notifyReason: 'LEAGUE_REWARD' };
  routeRankNotices(r.api, { active: () => on, find: async () => found });
  const other = { id: 'honor-level-up' };
  r.vignettes.add(other);
  expect(r.shown).toEqual([other]);
  const reward = { id: 'leagues-notification-8' };
  r.vignettes.add(reward);
  await tick();
  expect(r.shown).toEqual([other, reward]);
  found = null;
  const gone = { id: 'leagues-notification-9' };
  r.vignettes.add(gone);
  await tick();
  expect(r.shown).toEqual([other, reward, gone]);
  r.vignettes.remove(gone);
  expect(r.removed).toEqual([gone]);
  routeRankNotices({ getVignetteCelebrationManager: () => r.vignettes }, { find: () => Promise.reject(new Error('offline')) });
  on = false;
  found = promoted;
  const off = { id: 'leagues-notification-7' };
  r.vignettes.add(off);
  await tick();
  expect(r.shown).toEqual([other, reward, gone, off]);
  expect(rankCeremonies.value).toEqual([]);
});

test('rank and plain celebration toasts go to the Endfield toast; unknown ones stay with Riot', () => {
  enabled.value = true;
  const r = riot();
  routeRankNotices(r.api);
  const rank = { data: { title: 'Promoted to Gold II', details: 'Ranked Flex', iconElement: emblem('GOLD'), isMuted: false }, timing: 'slow' };
  const clicks: string[] = [];
  const loot = { data: { title: 'Chest <b>earned</b>', details: '', iconUrl: '/fe/x.png' }, timing: 'INFINITE', onClick: () => clicks.push('click'), onRemove: (e: { type: string }) => clicks.push(e.type) };
  const odd = { type: 'SomethingElse', data: { title: 'Odd' } };
  const blank = { data: { title: '   ' } };
  r.toasts.add(rank);
  r.toasts.add(loot);
  r.toasts.add(odd);
  r.toasts.add(blank);
  expect(r.toasted).toEqual([odd, blank]);
  expect(rankToasts.value).toMatchObject([
    { tier: 'GOLD', title: 'Promoted to Gold II', details: 'Ranked Flex', muted: false },
    { tier: '', title: 'Chest earned', icon: '/fe/x.png', hold: true },
  ]);
  closeToast(rankToasts.value[1]?.key ?? '', true);
  expect(clicks).toEqual(['click', 'dismissed']);
  closeToast(rankToasts.value[0]?.key ?? '');
  enabled.value = false;
  r.toasts.add(rank);
  r.toasts.add(loot);
  expect(r.toasted).toEqual([odd, blank, rank, loot]);
});

test('the preview uses the player’s own rank and only falls back to a sample when unranked', () => {
  expect(previewRank({ queueMap: { RANKED_SOLO_5x5: { tier: 'NONE' }, RANKED_FLEX_SR: { tier: 'EMERALD', division: 'I', leaguePoints: 63 } } })).toEqual({ tier: 'EMERALD', division: 'I', queueType: 'RANKED_FLEX_SR', leaguePoints: 63 });
  expect(previewRank(null)).toEqual({ tier: 'GOLD', division: 'IV', queueType: 'RANKED_SOLO_5x5', leaguePoints: 0 });
});

test('the ceremony preview always shows Grandmaster to Challenger, marked as a preview, in the queue you play', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ queueMap: { RANKED_FLEX_SR: { tier: 'SILVER', division: 'II', leaguePoints: 12 } } })));
  await previewRankNotice('ceremony', () => '', () => '');
  expect(rankCeremonies.value).toMatchObject([{ kind: 'promoted', tier: 'CHALLENGER', division: 'NA', from: 'GRANDMASTER', queueType: 'RANKED_FLEX_SR', preview: true }]);
  await previewRankNotice('ceremony', () => '', () => '');
  expect(rankCeremonies.value.length).toBe(1);
  resetRankNotices();
  vi.unstubAllGlobals();
});

test('mastery, honor and challenge vignettes become Endfield ceremonies and are acknowledged through Riot\u2019s own click', async () => {
  enabled.value = true;
  const r = riot();
  const resolve = vi.fn(async (kind: string) => (kind === 'honor' ? null : { kind: 'challenge' as const, rank: 'GOLD', title: 'Promoted to Gold', detail: '' }));
  routeRankNotices(r.api, { resolve });
  const log: string[] = [];
  const bg = (path: string) => ({ backgroundImageUrl: `/fe/lol-static-assets/images/${path}` });
  const entry = { data: bg('challenges-shared/VGN_CRS_BG.png'), onShow: () => log.push('show'), onClick: () => log.push('click'), onRemove: (e: { type: string }) => log.push(`remove:${e.type}`) };
  const honor = { data: bg('honor/celebration/Background.png') };
  const loot = { data: bg('loot/vignette.png') };
  expect(r.vignettes.add(entry)).toBe(entry);
  r.vignettes.add(honor);
  r.vignettes.add(loot);
  await tick();
  expect(r.shown).toEqual([loot, honor]);
  expect(resolve.mock.calls.map((c) => c[0])).toEqual(['challenge', 'honor']);
  expect(celebrations.value).toMatchObject([{ kind: 'challenge', rank: 'GOLD', title: 'Promoted to Gold' }]);
  expect(log).toEqual([]);
  closeCelebration(celebrations.value[0]?.key ?? '');
  expect(log).toEqual(['click', 'remove:dismissed']);
  expect(celebrations.value).toEqual([]);
  const again = { data: bg('challenges-shared/VGN_CRS_BG.png') };
  r.vignettes.add(again);
  await tick();
  expect(celebrations.value).toHaveLength(1);
  const told = vi.fn();
  (r.vignettes.remove as (e: unknown, cb?: unknown) => void)(again, told);
  expect(celebrations.value).toEqual([]);
  expect(told).toHaveBeenCalledWith({ type: 'managed' });
  expect(r.removed).toEqual([]);
  r.vignettes.remove(loot);
  expect(r.removed).toEqual([loot]);
  enabled.value = false;
  r.vignettes.add(entry);
  await tick();
  expect(r.shown).toEqual([loot, honor, entry]);
  expect(celebrations.value).toEqual([]);
});
