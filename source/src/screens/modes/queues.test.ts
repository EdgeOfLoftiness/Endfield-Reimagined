import { expect, test } from 'vitest';
import { queue } from '../../test/fixtures';
import { customLobbyBody, customModes, groupQueues, queueLabel } from './queues';

test('groups by gameSelectModeGroup in a fixed order, only available, visible, non-custom queues', () => {
  const groups = groupQueues([
    queue({ id: 450, gameSelectModeGroup: 'kARAM' }),
    queue({ id: 420, gameSelectPriority: 2 }),
    queue({ id: 400, gameSelectPriority: 1 }),
    queue({ id: 3140, gameSelectCategory: 'kTraining', isCustom: true, category: 'Custom' as never }),
    queue({ id: 1750, gameSelectModeGroup: 'kAlternativeLeagueGameModes' }),
    queue({ id: 9, gameSelectModeGroup: 'kNewMode' }),
    queue({ id: 700, isVisible: false }),
    queue({ id: 999, queueAvailability: 'PlatformDisabled' }),
    queue({ id: 3100, gameSelectCategory: 'CreateCustom', isCustom: true }),
  ]);
  expect(groups.map((g) => [g.id, g.queues.map((q) => q.id)])).toEqual([
    ['sr', [420, 400, 3140]],
    ['aram', [450]],
    ['other', [1750, 9]],
  ]);
});

test('no queues, no groups', () => {
  expect(groupQueues([])).toEqual([]);
});

test('customModes: only available CreateCustom queues, sorted by name', () => {
  const modes = customModes([
    queue({ id: 3110, name: 'SR Draft', gameSelectCategory: 'CreateCustom' }),
    queue({ id: 3100, name: 'SR Blind', gameSelectCategory: 'CreateCustom' }),
    queue({ id: 3120, name: 'SR Off', gameSelectCategory: 'CreateCustom', queueAvailability: 'PlatformDisabled' }),
    queue({ id: 400 }),
  ]);
  expect(modes.map((q) => q.id)).toEqual([3100, 3110]);
});

test('customLobbyBody uses the map, mode and mutator of the queue and clamps the team size to 1..5', () => {
  const mode = queue({ id: 3200, mapId: 12, gameMode: 'ARAM', gameTypeConfig: { id: 2 } as never, gameSelectCategory: 'CreateCustom' });
  expect(customLobbyBody(mode, { name: ' Room ', password: '', teamSize: 9, spectators: 'NotAllowed' })).toEqual({
    queueId: 3200,
    isCustom: true,
    customGameLobby: {
      lobbyName: 'Room',
      lobbyPassword: '',
      configuration: { gameMode: 'ARAM', mapId: 12, mutators: { id: 2 }, spectatorPolicy: 'NotAllowed', teamSize: 5 },
    },
  });
  expect(customLobbyBody(mode, { name: 'x', password: 'p', teamSize: 0, spectators: 'AllAllowed' }).customGameLobby!.configuration.teamSize).toBe(1);
});

test('the Practice Tool (kTraining) goes into Summoner\'s Rift even when flagged as an alternative mode', () => {
  const groups = groupQueues([queue({ id: 400 }), queue({ id: 3140, gameSelectModeGroup: 'kAlternativeLeagueGameModes', gameSelectCategory: 'kTraining', isCustom: true })]);
  expect(groups.map((g) => [g.id, g.queues.map((q) => q.id)])).toEqual([['sr', [400, 3140]]]);
});

test('a queue without a name is left out', () => {
  expect(groupQueues([queue({ id: 843, name: '' })])).toEqual([]);
});

test('16.22: TFT (own client) disappears from the picker; Classic Rift (kJade) becomes its own group named by the description', () => {
  const list = [
    queue({ id: 1100, gameMode: 'TFT', gameSelectModeGroup: 'kTeamfightTactics', name: 'TFT Ranked' }),
    queue({ id: 4310, gameMode: 'JADE', gameSelectModeGroup: 'kJade', name: '', shortName: 'Classic', description: 'Classic 5x5' }),
    queue({ id: 4320, gameMode: 'JADE', gameSelectModeGroup: 'kJade', name: 'Jade', shortName: 'Classic', description: 'Classic Co-op' }),
    queue({ id: 3260, gameMode: 'JADE', gameSelectModeGroup: 'kJade', name: 'Classic Rift', description: 'Classic (Blind Pick)', gameSelectCategory: 'CreateCustom', isCustom: true }),
    queue({ id: 3000, gameMode: 'TFT', name: 'TFT Custom', gameSelectCategory: 'CreateCustom', isCustom: true }),
  ];
  const groups = groupQueues(list);
  expect(groups.map((g) => [g.id, g.queues.map(queueLabel)])).toEqual([['classic', ['Classic 5x5', 'Classic Co-op']]]);
  expect(customModes(list).map(queueLabel)).toEqual(['Classic (Blind Pick)']);
  expect(queueLabel(queue({ name: 'ARAM', description: 'something else' }))).toBe('ARAM');
});
