import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { buildReport } from './FieldReport';
import {
  CONVERT_MS, fightResult, fightsOf, involvement, killsOf, laneOf, macroOf, MIN, objectivesOf, presenceOf, sideOf, zoneOf, convertedBy,
  type Fight, type TimelineEvent,
} from './macro';
import { FightsPanel, MapPanel, ObjectivesPanel, SupportPanel } from './macroPanels';
import { derive, fromGame, type Game, type Timeline } from './model';

const S = 1000;
const team = (pid: number) => (pid >= 1 && pid <= 5 ? 100 : pid >= 6 && pid <= 10 ? 200 : undefined);
const BARON = { x: 5000, y: 10400 };
const DRAGON = { x: 9800, y: 4400 };
const kill = (t: number, killer: number, victim: number, at = BARON, assists: number[] = []): TimelineEvent => ({ type: 'CHAMPION_KILL', timestamp: t * S, killerId: killer, victimId: victim, assistingParticipantIds: assists, position: at });

test('map zones: bases, lanes, river and each side of the jungle', () => {
  expect(zoneOf({ x: 500, y: 500 })).toBe('base');
  expect(zoneOf({ x: 14400, y: 14400 })).toBe('base');
  expect([laneOf({ x: 1000, y: 9000 }), laneOf({ x: 9000, y: 14000 }), laneOf({ x: 9000, y: 800 }), laneOf({ x: 7000, y: 7100 })]).toEqual(['TOP', 'TOP', 'BOT', 'MID']);
  expect(zoneOf({ x: 7400, y: 7400 })).toBe('lane');
  expect(zoneOf(BARON)).toBe('river');
  expect([zoneOf({ x: 3800, y: 7800 }), sideOf({ x: 3800, y: 7800 })]).toEqual(['jungle', 100]);
  expect([zoneOf({ x: 11000, y: 7000 }), sideOf({ x: 11000, y: 7000 })]).toEqual(['jungle', 200]);
});

test('objectives: towers go to the side that destroyed them, monsters to the killer, grubs merge, elder stands apart', () => {
  const events: TimelineEvent[] = [
    { type: 'ELITE_MONSTER_KILL', timestamp: 500 * S, killerId: 7, monsterType: 'HORDE', assistingParticipantIds: [8], position: BARON },
    { type: 'ELITE_MONSTER_KILL', timestamp: 520 * S, killerId: 7, monsterType: 'HORDE', position: BARON },
    { type: 'ELITE_MONSTER_KILL', timestamp: 540 * S, killerId: 8, monsterType: 'HORDE', position: BARON },
    { type: 'ELITE_MONSTER_KILL', timestamp: 600 * S, killerId: 2, monsterType: 'DRAGON', monsterSubType: 'FIRE_DRAGON', assistingParticipantIds: [5], position: DRAGON },
    { type: 'BUILDING_KILL', timestamp: 800 * S, teamId: 200, killerId: 4, buildingType: 'TOWER_BUILDING', assistingParticipantIds: [5], position: { x: 13800, y: 4300 } },
    { type: 'BUILDING_KILL', timestamp: 900 * S, teamId: 100, killerId: 0, buildingType: 'INHIBITOR_BUILDING', position: { x: 1100, y: 3800 } },
    { type: 'ELITE_MONSTER_KILL', timestamp: 2000 * S, killerId: 3, monsterType: 'DRAGON', monsterSubType: 'ELDER_DRAGON', position: DRAGON },
    { type: 'ELITE_MONSTER_KILL', timestamp: 2100 * S, killerId: 0, monsterType: 'BARON_NASHOR', position: BARON },
  ];
  const list = objectivesOf(events, team);
  expect(list.map((o) => [o.kind, o.team, o.count, o.by])).toEqual([
    ['GRUBS', 200, 3, [7, 8]],
    ['DRAGON', 100, 1, [2, 5]],
    ['TOWER', 100, 1, [4, 5]],
    ['INHIBITOR', 200, 1, []],
    ['ELDER', 100, 1, [3]],
  ]);
});

test('teamfights: 3+ deaths close in time and place; the team that takes an objective within 1:30 of the last death converted it', () => {
  const events = [kill(1000, 1, 6), kill(1008, 2, 7, BARON, [5]), kill(1015, 8, 3), kill(1100, 4, 9, DRAGON), kill(1300, 1, 6, DRAGON), kill(1305, 2, 7, { x: 1500, y: 13000 }), kill(1310, 3, 8, DRAGON)];
  const kills = killsOf(events);
  const objectives = objectivesOf(
    [
      { type: 'ELITE_MONSTER_KILL', timestamp: 1015 * S + CONVERT_MS - S, killerId: 1, monsterType: 'BARON_NASHOR', position: BARON },
      { type: 'ELITE_MONSTER_KILL', timestamp: 1310 * S + CONVERT_MS + S, killerId: 1, monsterType: 'DRAGON', position: DRAGON },
    ],
    team,
  );
  const fights = fightsOf(kills, objectives, team);
  expect(fights).toHaveLength(1);
  const [f] = fights as [Fight];
  expect([f.start, f.end, f.deaths[100], f.deaths[200], f.winner]).toEqual([1000 * S, 1015 * S, 1, 2, 100]);
  expect([...f.pids].sort((a, b) => a - b)).toEqual([1, 2, 3, 5, 6, 7, 8]);
  expect(fightResult(f, 100)).toBe('WON');
  expect(fightResult(f, 200)).toBe('LOST');
  expect(convertedBy(f, 100).map((o) => o.kind)).toEqual(['BARON']);
  expect(convertedBy(f, 200)).toEqual([]);
});

function frames(paths: Record<number, Array<{ x: number; y: number }>>): Timeline['frames'] {
  const length = Math.max(...Object.values(paths).map((p) => p.length));
  return Array.from({ length }, (_, i) => ({ timestamp: i * MIN, participantFrames: Object.fromEntries(Object.entries(paths).map(([pid, p]) => [pid, { position: p[Math.min(i, p.length - 1)] }])) }));
}

test('objective involvement: on the kill, through the fight that won it, or around it (flank, vision); far away does not count', () => {
  const tl: Timeline = { frames: frames({ 1: Array(30).fill({ x: 2000, y: 2000 }), 2: Array(30).fill({ x: 7200, y: 12000 }), 3: Array(30).fill({ x: 13000, y: 1500 }), 4: Array(30).fill({ x: 1000, y: 1000 }) }) };
  const events = [kill(1000, 1, 6, BARON), kill(1005, 6, 2, BARON), kill(1010, 1, 7, BARON, [4])];
  const kills = killsOf(events);
  const [baron] = objectivesOf([{ type: 'ELITE_MONSTER_KILL', timestamp: 1060 * S, killerId: 5, monsterType: 'BARON_NASHOR', position: BARON }], team);
  const fights = fightsOf(kills, [baron!], team);
  expect(involvement(baron!, 5, kills, tl, fights)).toBe('direct');
  expect(involvement(baron!, 1, kills, tl, fights)).toBe('fight');
  expect(involvement(baron!, 4, kills, tl, fights)).toBe('fight');
  expect(involvement(baron!, 2, kills, tl, [])).toBe('near');
  expect(involvement(baron!, 3, kills, tl, fights)).toBeNull();
});

test('presence: minutes in the enemy jungle and half before 15, and time away from bot lane', () => {
  const path = [{ x: 0, y: 0 }, ...Array(4).fill({ x: 11000, y: 7000 }), ...Array(6).fill({ x: 12000, y: 1500 }), ...Array(4).fill({ x: 7400, y: 7400 }), ...Array(10).fill({ x: 300, y: 300 })];
  const tl: Timeline = { frames: frames({ 1: path }) };
  expect(presenceOf(tl, 1, 100, MIN, 15 * MIN)).toEqual({ samples: 14, enemyJungle: 4, enemySide: 4, awayFromBot: 8 });
  expect(presenceOf(tl, 1, 200, MIN, 15 * MIN)).toEqual({ samples: 15, enemyJungle: 0, enemySide: 7, awayFromBot: 9 });
});

function supportGame(): { game: Game; timeline: Timeline } {
  const ids = [...Array(10).keys()];
  const game: Game = {
    gameId: 7,
    gameDuration: 1800,
    gameMode: 'CLASSIC',
    mapId: 11,
    participantIdentities: ids.map((i) => ({ participantId: i + 1, player: { puuid: i === 4 ? 'me' : `p${i}`, gameName: `P${i}` } })),
    participants: ids.map((i) => ({
      participantId: i + 1,
      teamId: i < 5 ? 100 : 200,
      championId: 100 + i,
      spell1Id: i % 5 === 1 ? 11 : 4,
      stats: {
        win: i < 5,
        kills: i % 5 === 4 ? 1 : 4,
        deaths: 3,
        assists: i % 5 === 4 ? 14 : 5,
        totalMinionsKilled: [180, 20, 200, 230, 30][i % 5],
        totalDamageDealtToChampions: 12000,
        totalDamageTaken: 15000,
        goldEarned: 9000,
        visionScore: i % 5 === 4 ? 80 : 20,
        wardsPlaced: i % 5 === 4 ? 30 : 8,
        wardsKilled: i % 5 === 4 ? 9 : 2,
        visionWardsBoughtInGame: i % 5 === 4 ? 6 : 1,
        timeCCingOthers: i % 5 === 4 ? 55 : 10,
      },
    })),
  };
  const lanes: Array<{ x: number; y: number }> = [
    { x: 1500, y: 11000 },
    { x: 4000, y: 8000 },
    { x: 7300, y: 7300 },
    { x: 11000, y: 1200 },
    { x: 11300, y: 1500 },
  ];
  const paths: Record<number, Array<{ x: number; y: number }>> = {};
  ids.forEach((i) => (paths[i + 1] = Array(31).fill(i < 5 ? lanes[i]! : { x: MAP - lanes[i - 5]!.y, y: MAP - lanes[i - 5]!.x })));
  const fr = frames(paths)!;
  fr[20]!.events = [kill(1200, 1, 6, BARON, [5]), kill(1205, 2, 7, BARON, [5]), kill(1210, 9, 3, BARON)];
  fr[21]!.events = [{ type: 'ELITE_MONSTER_KILL', timestamp: 1260 * S, killerId: 2, monsterType: 'BARON_NASHOR', position: BARON } as TimelineEvent];
  return { game, timeline: { frames: fr } };
}
const MAP = 14900;

let host: HTMLElement;
beforeEach(() => void (host = document.body.appendChild(document.createElement('div'))));
afterEach(() => {
  render(null, host);
  host.remove();
});

test('a support gets vision and utility instead of damage and gold, a support duel, and the macro panels', () => {
  const { game, timeline } = supportGame();
  const model = fromGame(game)!;
  const state = buildReport(model, timeline, 'me');
  if (state.kind !== 'ready') throw new Error(state.kind);
  const { me, macro, opp } = state.report;
  expect(me.pos).toBe('UTILITY');
  expect(opp?.pos).toBe('UTILITY');
  expect(macro).not.toBeNull();
  expect(macro!.involved.size).toBe(1);
  expect(macro!.joined).toHaveLength(1);
  act(() =>
    render(
      <>
        <SupportPanel me={me} all={model.players} />
        <ObjectivesPanel macro={macro!} />
        <FightsPanel macro={macro!} />
        <MapPanel macro={macro!} all={model.players} />
      </>,
      host,
    ),
  );
  expect(host.querySelector('[data-kind="support"] .ef-pgr-big b')!.textContent).toBe('2.67');
  expect([...host.querySelectorAll('[data-kind="support"] .ef-pgr-mini dt')].map((d) => d.textContent)).toEqual(['WARDS PLACED', 'WARDS CLEARED', 'CONTROL WARDS', 'CC TIME']);
  expect(host.querySelector('[data-kind="objectives"] .ef-pgr-say')!.textContent).toBe("You were part of 1 of your team's 1 objectives: 1 through the fight that won it.");
  expect([...host.querySelectorAll('.ef-pgr-objs li')].map((li) => li.textContent)).toEqual(['BARON1 – 0YOU 1/1']);
  const row = host.querySelector('.ef-pgr-fights li')!;
  expect(row.textContent).toBe('20:002–1WON2A→ BARON +0:50');
  expect(host.querySelectorAll('.ef-pgr-map .ef-pgr-step')).toHaveLength(31);
  expect([...host.querySelectorAll('[data-kind="map"] dt')].map((d) => d.textContent)).toEqual(['ENEMY JUNGLE · PRE-15', 'FORWARD · ENEMY HALF', 'DEATHS IN ENEMY HALF', 'ROAMS · PRE-15']);
});

test('without timeline events there are no macro panels; non-supports keep the damage and gold panels', () => {
  const { game } = supportGame();
  const model = fromGame(game)!;
  derive(model);
  const state = buildReport(fromGame(game)!, { frames: [] }, 'p0');
  if (state.kind !== 'ready') throw new Error(state.kind);
  expect(state.report.macro).toBeNull();
  expect(macroOf(model, null, model.players[0]!)).toBeNull();
});
