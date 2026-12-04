import { computed, type Signal } from '@preact/signals';
import { createGameData, type GameData } from '../data/gamedata';
import { request } from './request';
import { connect } from './socket';
import { createListStore, createStore, type StoreState } from './store';
import type { ClientAudio } from '../shell/sound';
import type {
  LolChatFriendResource,
  LolChatGroupResource,
  LolChatConversationResource,
  LolChatFriendRequestResource,
  LolChatUserResource,
  LolLootPlayerLoot,
  LolEndOfGameEndOfGameStats,
  LolGameflowGameflowSession,
  LolHonorV2Ballot,
  LolHonorV2Honor,
  LolPerksPerkPageResource,
  LolPerksRecommendedPositionsMapResource,
  TeamBuilderDirect_ChampGridChampion,
  TeamBuilderDirect_ChampSelectSession,
  TeamBuilderDirect_SkinSelectorSkin,
  LolGameflowGameflowPhase,
  LolGameQueuesQueue,
  LolLobbyLobbyCustomGame,
  LolLobbyLobbyDto,
  LolLobbyPartyStatusDto,
  LolLobbyReceivedInvitationDto,
  LolMatchmakingMatchmakingReadyCheckResource,
  LolMatchmakingMatchmakingSearchResource,
} from './types';

export type { StoreState } from './store';

export interface Profile {
  backgroundSkinId?: number;
}

export interface Lcu {
  gameflowPhase: Signal<StoreState<LolGameflowGameflowPhase>>;
  currentSummoner: Signal<StoreState<unknown>>;
  build: Signal<StoreState<{ version: string }>>;
  regionLocale: Signal<StoreState<{ locale: string }>>;
  lobby: Signal<StoreState<LolLobbyLobbyDto>>;
  search: Signal<StoreState<LolMatchmakingMatchmakingSearchResource>>;
  readyCheck: Signal<StoreState<LolMatchmakingMatchmakingReadyCheckResource>>;
  invitations: Signal<StoreState<LolLobbyReceivedInvitationDto[]>>;
  queues: Signal<StoreState<LolGameQueuesQueue[]>>;
  friends: Signal<StoreState<LolChatFriendResource[]>>;
  friendGroups: Signal<StoreState<LolChatGroupResource[]>> & { refresh: () => Promise<void> };
  customGames: { state: Signal<StoreState<LolLobbyLobbyCustomGame[]>>; refresh: () => Promise<void> };
  profile: (puuid: string) => Promise<Profile | null>;
  name: (puuid: string) => Promise<string | null>;
  game: GameData;
  champSelect: Signal<StoreState<TeamBuilderDirect_ChampSelectSession>>;
  skins: Signal<StoreState<TeamBuilderDirect_SkinSelectorSkin[]>>;
  pickable: Signal<StoreState<number[]>>;
  bannable: Signal<StoreState<number[]>>;
  subset: Signal<StoreState<number[]>> & { refresh: () => Promise<void> };
  crowdFavorites: Signal<StoreState<number[]>>;
  perkPages: Signal<StoreState<LolPerksPerkPageResource[]>>;
  currentPerkPage: Signal<StoreState<LolPerksPerkPageResource>>;
  gameflowSession: Signal<StoreState<LolGameflowGameflowSession>>;
  spectating: Signal<StoreState<boolean>>;
  honorBallot: Signal<StoreState<LolHonorV2Ballot>>;
  honorRecognition: Signal<StoreState<LolHonorV2Honor[]>>;
  endOfGame: Signal<StoreState<LolEndOfGameEndOfGameStats>>;
  eogParty: Signal<StoreState<LolLobbyPartyStatusDto>>;
  lanes: Signal<StoreState<Record<string, LolPerksRecommendedPositionsMapResource>>>;
  gridChampions: Signal<StoreState<TeamBuilderDirect_ChampGridChampion[]>>;
  chatMe: Signal<StoreState<LolChatUserResource>>;
  wallet: Signal<StoreState<Record<string, number>>> & { refresh: () => Promise<void> };
  orangeEssence: Signal<StoreState<LolLootPlayerLoot>> & { refresh: () => Promise<void> };
  friendRequests: Signal<StoreState<LolChatFriendRequestResource[]>>;
  audioSettings: Signal<StoreState<{ data?: ClientAudio }>>;
  conversations: Signal<StoreState<LolChatConversationResource[]>> & { refresh: () => Promise<void> };
  loot: Signal<StoreState<LolLootPlayerLoot[]>> & { refresh: () => Promise<void> };
  events: { onPrefix: (prefix: string, fn: (uri: string, eventType: string, data: unknown) => void) => () => void };
}

type Fetcher = (url: string) => Promise<Response>;

function cachedByPuuid<T>(url: (puuid: string) => string, pick: (body: unknown) => T | null, fetcher: Fetcher) {
  const cache = new Map<string, Promise<T | null>>();
  return (puuid: string): Promise<T | null> => {
    let entry = cache.get(puuid);
    if (!entry) {
      entry = fetcher(url(encodeURIComponent(puuid)))
        .then((r) => (r.ok ? r.json() : null))
        .then((body: unknown) => (body ? pick(body) : null))
        .catch(() => null);
      cache.set(puuid, entry);
    }
    return entry;
  };
}

export const createProfiles = (fetcher: Fetcher = (u) => fetch(u)) =>
  cachedByPuuid<Profile>((p) => `/lol-summoner/v1/summoner-profile?puuid=${p}`, (b) => b as Profile, fetcher);

export const createNames = (fetcher: Fetcher = (u) => fetch(u)) =>
  cachedByPuuid<string>((p) => `/lol-summoner/v1/summoners-by-puuid-cached/${p}`, (b) => {
    const n = (b as { gameName?: unknown }).gameName;
    return typeof n === 'string' && n ? n : null;
  }, fetcher);

export const REFRESH_BATCH_MS = 300;

export function refreshOnPrefix<S extends { refresh: () => Promise<void> }>(store: S, socket: Pick<ReturnType<typeof connect>, 'subscribePrefix'>, prefix: string, skip?: string): S {
  let timer: ReturnType<typeof setTimeout> | null = null;
  socket.subscribePrefix(prefix, (uri) => {
    if (uri === skip || timer) return;
    timer = setTimeout(() => {
      timer = null;
      void store.refresh();
    }, REFRESH_BATCH_MS);
  });
  return store;
}

function firstWithData<T>(stores: Array<Signal<StoreState<T>>>): Signal<StoreState<T>> {
  return computed(() => stores.find((s) => s.value.data != null)?.value ?? stores[0]!.value) as Signal<StoreState<T>>;
}

export const friendRequestsStore = (socket: ReturnType<typeof connect>) => refreshOnPrefix(createStore<LolChatFriendRequestResource[]>('/lol-chat/v2/friend-requests', socket), socket, '/lol-chat/v1/friend-requests');

const lootStore = (socket: ReturnType<typeof connect>) => refreshOnPrefix(createStore<LolLootPlayerLoot[]>('/lol-loot/v1/player-loot', socket), socket, '/lol-loot/', '/lol-loot/v1/player-loot');

export function createLcu(doc: Document = document): Lcu {
  const link = doc.querySelector<HTMLLinkElement>('link[rel="riot:plugins:websocket"]');
  if (!link) throw new Error('LCU WebSocket link not found');
  const socket = connect(link.href);
  const games = createStore<LolLobbyLobbyCustomGame[]>('/lol-lobby/v1/custom-games', socket);
  return {
    gameflowPhase: createStore('/lol-gameflow/v1/gameflow-phase', socket),
    currentSummoner: createStore('/lol-summoner/v1/current-summoner', socket),
    build: createStore('/system/v1/builds', socket),
    regionLocale: createStore('/riotclient/region-locale', socket),
    lobby: createStore('/lol-lobby/v2/lobby', socket),
    search: createStore('/lol-matchmaking/v1/search', socket),
    readyCheck: createStore('/lol-matchmaking/v1/ready-check', socket),
    invitations: createStore('/lol-lobby/v2/received-invitations', socket),
    queues: createStore('/lol-game-queues/v1/queues', socket),
    friends: createListStore('/lol-chat/v1/friends', socket),
    friendGroups: refreshOnPrefix(createStore('/lol-chat/v1/friend-groups', socket), socket, '/lol-chat/v1/friend-groups/'),
    customGames: {
      state: games,
      refresh: async () => {
        await request('POST', '/lol-lobby/v1/custom-games/refresh').catch(() => {});
        await games.refresh();
      },
    },
    profile: createProfiles(),
    name: createNames(),
    game: createGameData(),
    champSelect: createStore('/lol-champ-select/v1/session', socket),
    skins: createStore('/lol-champ-select/v1/skin-carousel-skins', socket),
    pickable: createStore('/lol-champ-select/v1/pickable-champion-ids', socket),
    bannable: createStore('/lol-champ-select/v1/bannable-champion-ids', socket),
    subset: createStore('/lol-lobby-team-builder/champ-select/v1/subset-champion-list', socket),
    crowdFavorites: firstWithData([
      createStore<number[]>('/lol-lobby-team-builder/champ-select/v1/crowd-favorte-champion-list', socket),
      createStore<number[]>('/lol-lobby-team-builder/champ-select/v1/crowd-favorite-champion-list', socket),
    ]),
    perkPages: createStore('/lol-perks/v1/pages', socket),
    currentPerkPage: createStore('/lol-perks/v1/currentpage', socket),
    gameflowSession: createStore('/lol-gameflow/v1/session', socket),
    spectating: createStore<boolean>('/lol-gameflow/v1/spectate', socket),
    honorBallot: createStore('/lol-honor-v2/v1/ballot', socket),
    honorRecognition: createStore('/lol-honor-v2/v1/recognition', socket),
    endOfGame: createStore('/lol-end-of-game/v1/eog-stats-block', socket),
    eogParty: createStore('/lol-lobby/v2/party/eog-status', socket),
    lanes: createStore('/lol-perks/v1/recommended-champion-positions', socket),
    gridChampions: createStore('/lol-champ-select/v1/all-grid-champions', socket),
    chatMe: createStore('/lol-chat/v1/me', socket),
    wallet: refreshOnPrefix(createStore('/lol-inventory/v1/wallet?currencyTypes=' + encodeURIComponent('["RP","lol_blue_essence"]'), socket), socket, '/lol-inventory/'),
    orangeEssence: createStore('/lol-loot/v1/player-loot/CURRENCY_cosmetic', socket),
    friendRequests: friendRequestsStore(socket),
    audioSettings: createStore('/lol-settings/v1/local/lol-audio', socket),
    conversations: createListStore('/lol-chat/v1/conversations', socket),
    loot: lootStore(socket),
    events: { onPrefix: (prefix, fn) => socket.subscribePrefix(prefix, fn) },
  };
}
