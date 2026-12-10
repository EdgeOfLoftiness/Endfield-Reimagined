import { expect, test } from 'vitest';
import { action, arenaSession, cell, session } from '../../test/fixtures';
import { actingCells, allyWants, arenaBanCells, arenaPickOrder, arenaSubteams, arenaTeamSize, banIntents, banPhase, banSlots, bansByTeam, displayedChampion, flatActions, laneOpponent, myTurn, pickIntent, remainingSeconds, selectPhase, unavailable, watching } from './logic';

test('flatActions flattens the turn groups', () => {
  const s = session({ actions: [[action({ id: 1 })], [action({ id: 2 }), action({ id: 3 })]] });
  expect(flatActions(s).map((a) => a.id)).toEqual([1, 2, 3]);
});

test('my in-progress ban action is my turn to ban', () => {
  const s = session({ actions: [[action({ id: 100, actorCellId: -1, type: 'phase_transition', completed: true })], [action({ id: 0, type: 'ban', isInProgress: true })]] });
  expect(myTurn(s)).toEqual({ action: expect.objectContaining({ id: 0 }), kind: 'ban' });
  expect(selectPhase(s)).toBe('ban');
});

test('my completed action or one by another player is not my turn', () => {
  const done = session({ actions: [[action({ type: 'pick', isInProgress: true, completed: true })]] });
  expect(myTurn(done)).toBeNull();
  const other = session({ actions: [[action({ actorCellId: 3, type: 'pick', isInProgress: true })]] });
  expect(myTurn(other)).toBeNull();
  expect(selectPhase(other)).toBe('waiting');
});

test('my turn to pick and finalization phase', () => {
  expect(selectPhase(session({ actions: [[action({ type: 'pick', isInProgress: true })]] }))).toBe('pick');
  expect(selectPhase(session({ timer: { phase: 'FINALIZATION', adjustedTimeLeftInPhase: 1, totalTimeInPhase: 1, internalNowInEpochMs: 0, isInfinite: false } as never }))).toBe('finalization');
  expect(selectPhase(session({ timer: { phase: 'PLANNING', adjustedTimeLeftInPhase: 1, totalTimeInPhase: 1, internalNowInEpochMs: 0, isInfinite: false } as never }))).toBe('planning');
  expect(selectPhase(session({ timer: { phase: 'GAME_STARTING', adjustedTimeLeftInPhase: 0, totalTimeInPhase: 0, internalNowInEpochMs: 0, isInfinite: false } as never }))).toBe('none');
});

test('bans per team come from completed actions, with 0 for a null ban, added to the bans field when present', () => {
  const s = session({
    actions: [[action({ type: 'ban', completed: true, championId: 157, isAllyAction: true })], [action({ type: 'ban', completed: true, championId: -1 })], [action({ type: 'ban', completed: true, championId: 266, isAllyAction: false })], [action({ type: 'ban', championId: 10, isInProgress: true })]],
    bans: { myTeamBans: [157, 55], theirTeamBans: [], numBans: 3 } as never,
  });
  expect(bansByTeam(s)).toEqual({ mine: [157, 0, 55], theirs: [266] });
});

test('unavailable: banned and locked by another; with duplicate picks only the banned', () => {
  const actions = [[action({ type: 'ban', completed: true, championId: 157 })], [action({ actorCellId: 1, type: 'pick', completed: true, championId: 266 }), action({ actorCellId: 0, type: 'pick', completed: true, championId: 103 }), action({ actorCellId: 2, type: 'pick', isInProgress: true, championId: 99 })]];
  expect(unavailable(session({ actions }))).toEqual(new Map([[157, 'banned'], [266, 'picked']]));
  expect(unavailable(session({ actions, allowDuplicatePicks: true }))).toEqual(new Map([[157, 'banned']]));
});

test('allies want: planning intent and in-progress pick highlight, excluding mine', () => {
  const s = session({
    myTeam: [cell({ cellId: 0, championPickIntent: 1 }), cell({ cellId: 1, championPickIntent: 157 })],
    actions: [[action({ actorCellId: 2, type: 'pick', isInProgress: true, championId: 266 }), action({ actorCellId: 0, type: 'pick', isInProgress: true, championId: 103 }), action({ actorCellId: 7, type: 'pick', isAllyAction: false, championId: 55 })]],
  });
  expect([...allyWants(s)]).toEqual([157, 266]);
});

test('remaining time is never negative and rounded up', () => {
  expect(remainingSeconds(30000, 1000, 1000)).toBe(30);
  expect(remainingSeconds(30000, 1000, 2500)).toBe(29);
  expect(remainingSeconds(1000, 0, 5000)).toBe(0);
});

test('displayed champion: confirmed pick, else the intent, else none', () => {
  expect(displayedChampion(cell({ championId: 103 }))).toEqual({ championId: 103, locked: true });
  expect(displayedChampion(cell({ championId: 0, championPickIntent: 103 }))).toEqual({ championId: 103, locked: false });
  expect(displayedChampion(cell())).toBeNull();
});

test('planning: the turn is declaring intent on the pick action, even with the ban marked in progress', () => {
  const planning = { phase: 'PLANNING', adjustedTimeLeftInPhase: 1, totalTimeInPhase: 1, internalNowInEpochMs: 0, isInfinite: false } as never;
  const s = session({ timer: planning, actions: [[action({ id: 0, type: 'ban', isInProgress: true })], [action({ id: 1, type: 'pick' })]] });
  expect(myTurn(s)).toEqual({ action: expect.objectContaining({ id: 1 }), kind: 'intent' });
  expect(selectPhase(s)).toBe('planning');
  expect(actingCells(s).size).toBe(0);
});

test('pick intent like Riot: my pending pick whenever I am not banning or picking right now', () => {
  const planning = { phase: 'PLANNING', adjustedTimeLeftInPhase: 1, totalTimeInPhase: 1, internalNowInEpochMs: 0, isInfinite: false } as never;
  const intentOn = (id: number) => ({ action: expect.objectContaining({ id }), kind: 'intent' });
  const pick = action({ id: 6, type: 'pick' });
  expect(pickIntent(session({ timer: planning, actions: [[action({ id: 0, type: 'ban', isInProgress: true })], [pick]] }))).toEqual(intentOn(6));
  expect(pickIntent(session({ actions: [[action({ id: 0, type: 'ban', isInProgress: true })], [pick]] }))).toBeNull();
  expect(pickIntent(session({ actions: [[action({ id: 0, type: 'ban', isInProgress: true, completed: true }), action({ id: 1, actorCellId: 3, type: 'ban', isInProgress: true })], [pick]] }))).toEqual(intentOn(6));
  expect(pickIntent(session({ actions: [[action({ id: 2, actorCellId: 3, type: 'pick', isInProgress: true })], [pick]] }))).toEqual(intentOn(6));
  expect(pickIntent(session({ actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] }))).toBeNull();
  expect(pickIntent(session({ actions: [[action({ id: 6, type: 'pick', completed: true, championId: 103 })]] }))).toBeNull();
  expect(pickIntent(session({ actions: [[action({ id: 2, actorCellId: 3, type: 'pick', isInProgress: true })]] }))).toBeNull();
  expect(pickIntent(session({ timer: { phase: 'FINALIZATION' } as never, actions: [[pick]] }))).toBeNull();
});

test('acting slots: banning or picking, only in-progress actions', () => {
  const s = session({ actions: [[action({ actorCellId: 0, type: 'ban', isInProgress: true }), action({ actorCellId: 1, type: 'pick', isInProgress: true }), action({ actorCellId: 2, type: 'pick', completed: true })]] });
  expect([...actingCells(s)]).toEqual([[0, 'ban'], [1, 'pick']]);
});

test('lane opponent: by position when the LCU sends it; without position, the only enemy of the lane by recommendation', () => {
  const lanes = { '238': { recommendedPositions: ['MIDDLE'] }, '266': { recommendedPositions: ['TOP'] }, '7': { recommendedPositions: ['MIDDLE', 'BOTTOM'] } };
  expect(laneOpponent([cell({ assignedPosition: 'middle', championId: 238 }), cell({ assignedPosition: 'top', championId: 266 })], 'middle', lanes)).toBe(238);
  expect(laneOpponent([cell({ assignedPosition: 'middle', championId: 0 }), cell({ championId: 238 })], 'MIDDLE', lanes)).toBe(0);
  expect(laneOpponent([cell({ championId: 238 }), cell({ championId: 266 }), cell({ championId: 0 })], 'middle', lanes)).toBe(238);
  expect(laneOpponent([cell({ championId: 238 }), cell({ championId: 7 })], 'middle', lanes)).toBe(0);
  expect(laneOpponent([cell({ championId: 266 })], 'middle', lanes)).toBe(0);
  expect(laneOpponent([cell({ championId: 238 })], '', lanes)).toBe(0);
});

test('ban phase: any ban in progress during BAN_PICK; it does not count during planning', () => {
  const bans = [[action({ id: 1, actorCellId: 5, isAllyAction: false, type: 'ban', isInProgress: true })]];
  expect(banPhase(session({ actions: bans }))).toBe(true);
  expect(banPhase(session({ actions: bans, timer: { phase: 'PLANNING' } as never }))).toBe(false);
  expect(banPhase(session({ actions: [[action({ id: 1, type: 'ban', completed: true, championId: 5 })], [action({ id: 2, type: 'pick', isInProgress: true })]] }))).toBe(false);
});

test('ban strip: one slot per action, in order; an enemy who banned without showing stays hidden only during the phase; null means "no ban"', () => {
  const during = session({ actions: [[
    action({ id: 1, type: 'ban', completed: true, championId: 157 }),
    action({ id: 2, actorCellId: 1, type: 'ban', isInProgress: true, championId: 266 }),
    action({ id: 3, actorCellId: 2, type: 'ban', completed: true, championId: -1 }),
    action({ id: 4, actorCellId: 5, isAllyAction: false, type: 'ban', completed: true, championId: 0 }),
    action({ id: 5, actorCellId: 6, isAllyAction: false, type: 'ban', isInProgress: true }),
  ]] });
  expect(banSlots(during)).toEqual({
    mine: [{ key: 1, id: 157, state: 'done' }, { key: 2, id: 0, state: 'empty' }, { key: 3, id: 0, state: 'none' }],
    theirs: [{ key: 4, id: 0, state: 'hidden' }, { key: 5, id: 0, state: 'empty' }],
  });
  const after = session({ actions: [[action({ id: 4, actorCellId: 5, isAllyAction: false, type: 'ban', completed: true, championId: 0 })]] });
  expect(banSlots(after).theirs).toEqual([{ key: 4, id: 0, state: 'none' }]);
  const listed = session({ actions: [[action({ id: 4, actorCellId: 5, isAllyAction: false, type: 'ban', completed: true, championId: 0 })]], bans: { myTeamBans: [103], theirTeamBans: [266, 266], numBans: 2 } as never });
  expect(banSlots(listed)).toEqual({ mine: [{ key: -1, id: 103, state: 'done' }], theirs: [{ key: 4, id: 266, state: 'done' }] });
  expect(banSlots(session())).toEqual({ mine: [], theirs: [] });
});

test('ban intent of allies: in-progress highlight or already banned, only in the ban phase', () => {
  const actions = [[
    action({ id: 1, type: 'ban', isInProgress: true, championId: 157 }),
    action({ id: 2, actorCellId: 1, type: 'ban', completed: true, championId: 266 }),
    action({ id: 3, actorCellId: 2, type: 'ban', isInProgress: true }),
    action({ id: 4, actorCellId: 5, isAllyAction: false, type: 'ban', isInProgress: true, championId: 103 }),
  ]];
  expect([...banIntents(session({ actions }))]).toEqual([[0, { championId: 157, done: false }], [1, { championId: 266, done: true }]]);
  expect(banIntents(session({ actions: [[action({ id: 2, actorCellId: 1, type: 'ban', completed: true, championId: 266 })]] })).size).toBe(0);
});

test('who is picking besides me: the ally with their highlight; with no ally, the enemy without a champion', () => {
  const myTeam = [cell({ cellId: 0 }), cell({ cellId: 1, championPickIntent: 266 })];
  const theirTeam = [cell({ cellId: 5, team: 2 })];
  const pick = (actorCellId: number, championId = 0) => action({ actorCellId, isAllyAction: actorCellId < 5, type: 'pick', isInProgress: true, championId });
  expect(watching(session({ myTeam, theirTeam, actions: [[pick(5, 157), pick(1, 103)]] }))).toEqual({ cell: myTeam[1], foe: false, championId: 103 });
  expect(watching(session({ myTeam, theirTeam, actions: [[pick(1)]] }))!.championId).toBe(266);
  expect(watching(session({ myTeam, theirTeam, actions: [[pick(5, 157)]] }))).toEqual({ cell: theirTeam[0], foe: true, championId: 0 });
  expect(watching(session({ myTeam, theirTeam, actions: [[pick(0, 103)]] }))).toBeNull();
  expect(watching(session({ myTeam, theirTeam, actions: [[pick(9)]] }))).toBeNull();
  expect(watching(session({ myTeam, theirTeam, actions: [[pick(1)]], timer: { phase: 'FINALIZATION' } as never }))).toBeNull();
});

test('Arena: team size by queue; teams come from the slots, in pairs (8 teams) and trios (6), with mine marked', () => {
  expect(arenaTeamSize(1700)).toBe(2);
  expect(arenaTeamSize(1740)).toBe(3);
  expect(arenaTeamSize(undefined)).toBe(2);
  const duo = arenaSubteams(arenaSession(2, 8, 9), 2);
  expect(duo.map((g) => [g.index, g.cells.map((c) => c.cellId), g.mine])).toEqual([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i, [i * 2, i * 2 + 1], i === 4]));
  const trio = arenaSubteams(arenaSession(3, 6, 4), 3);
  expect(trio).toHaveLength(6);
  expect(trio.every((g) => g.cells.length === 3)).toBe(true);
  expect(trio.filter((g) => g.mine).map((g) => g.cells.map((c) => c.cellId))).toEqual([[3, 4, 5]]);
  const few = arenaSubteams(session({ localPlayerCellId: 6, myTeam: [cell({ cellId: 6 }), cell({ cellId: 7 }), cell({ cellId: 8 })], theirTeam: [cell({ cellId: 15 })] }), 3);
  expect(few.map((g) => [g.index, g.cells.length, g.mine])).toEqual([[2, 3, true], [5, 1, false]]);
});

test('Arena: pick order from the actions: one round per group with picks, with the teams of whoever picks in it', () => {
  const round = (cells: number[], over = {}) => cells.map((actorCellId) => action({ actorCellId, type: 'pick', ...over }));
  const bans = [0, 1, 2, 3].map((actorCellId) => action({ actorCellId, type: 'ban', completed: true }));
  const duo = arenaSession(2, 8, 9, { actions: [bans, round([0, 1, 2, 3], { completed: true }), round([4, 5, 6, 7], { isInProgress: true }), round([8, 9, 10, 11]), round([12, 13, 14, 15])] });
  expect(arenaPickOrder(duo, 2)).toEqual([
    { teams: [0, 1], state: 'done' },
    { teams: [2, 3], state: 'now' },
    { teams: [4, 5], state: 'next' },
    { teams: [6, 7], state: 'next' },
  ]);
  const trio = arenaSession(3, 6, 4, { actions: [round([0, 1, 2, 3, 4, 5], { isInProgress: true }), round([6, 7, 8, 9, 10, 11]), round([12, 13, 14, 15, 16, 17])] });
  expect(arenaPickOrder(trio, 3).map((r) => r.teams)).toEqual([[0, 1], [2, 3], [4, 5]]);
  const solo = arenaSession(2, 2, 0, { actions: [round([0], { completed: true }), round([1]), round([2]), round([3])] });
  expect(arenaPickOrder(solo, 2)).toEqual([
    { teams: [0], state: 'now' },
    { teams: [1], state: 'next' },
  ]);
  expect(arenaPickOrder(arenaSession(2, 8, 0, { actions: [bans] }), 2)).toEqual([]);
});

test('Arena: ban per player: those of my team right away, those of the others hidden until the round (and the reveal) ends', () => {
  const ban = (actorCellId: number, over = {}) => action({ actorCellId, type: 'ban', ...over });
  const during = arenaSession(3, 6, 4, {
    actions: [[ban(3, { isInProgress: true, championId: 266 }), ban(4, { completed: true, championId: 157 }), ban(5, { isInProgress: true }), ban(0, { completed: true, championId: 103 }), ban(1, { completed: true }), ban(2, { isInProgress: true, championId: 103 })]],
  });
  expect([...arenaBanCells(during, 3)]).toEqual([
    [3, { id: 266, state: 'intent' }],
    [4, { id: 157, state: 'done' }],
    [0, { id: 0, state: 'hidden' }],
    [1, { id: 0, state: 'hidden' }],
  ]);
  const after = arenaSession(3, 6, 4, { actions: [[ban(4, { completed: true, championId: 157 }), ban(5, { completed: true, championId: -1 }), ban(0, { completed: true, championId: 103 }), ban(1, { completed: true })]] });
  expect([...arenaBanCells(after, 3)]).toEqual([
    [4, { id: 157, state: 'done' }],
    [5, { id: 0, state: 'none' }],
    [0, { id: 103, state: 'done' }],
    [1, { id: 0, state: 'none' }],
  ]);
  expect(arenaBanCells(after, 3, true).get(0)).toEqual({ id: 0, state: 'hidden' });
  expect(arenaBanCells(after, 3, true).get(4)).toEqual({ id: 157, state: 'done' });
  expect(arenaBanCells(arenaSession(2, 8, 2, { actions: after.actions as never }), 2, true).get(5)!.state).toBe('hidden');
});
