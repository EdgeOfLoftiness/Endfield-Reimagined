import { dec } from '../format';
import { lessIsBetterTaken, type Position } from '../postgame/model';
import { PING_KEYS, type RoflGame, type RoflKey, type RoflLine } from '../rofl';
import { kindTotals, runeYields, spellName, type KindTotal, type RuneInfo, type StatBag } from '../runes';
import type { Contrast, SoloGame, Split } from './soloqData';

export interface Joined {
  g: SoloGame;
  r: RoflGame;
}

export const joinRofl = (games: SoloGame[], rofl: Map<number, RoflGame>): Joined[] =>
  games.flatMap((g) => {
    const r = rofl.get(g.id);
    return r ? [{ g, r }] : [];
  });

const val = (l: RoflLine | null | undefined, k: RoflKey) => l?.[k] ?? 0;
const mins = (j: Joined) => Math.max(1, (j.r.seconds || j.g.minutes * 60) / 60);
const total = (list: Joined[], f: (j: Joined) => number) => list.reduce((t, j) => t + f(j), 0);
const perGame = (list: Joined[], f: (j: Joined) => number) => (list.length ? total(list, f) / list.length : 0);
const perMin = (list: Joined[], f: (j: Joined) => number) => total(list, f) / Math.max(1, total(list, mins));
const splitOf = (key: string, label: string, list: Joined[]): Split & { label: string } => ({
  key,
  label,
  games: list.length,
  wins: list.filter((j) => j.g.win).length,
});

export const pingsOf = (l: RoflLine | null | undefined) => PING_KEYS.reduce((t, [k]) => t + val(l, k), 0);
export const castsOf = (l: RoflLine | null | undefined) => val(l, 'SPELL1_CAST') + val(l, 'SPELL2_CAST') + val(l, 'SPELL3_CAST') + val(l, 'SPELL4_CAST');

export interface Comms {
  games: number;
  perGame: number;
  perMin: number;
  winPerGame: number | null;
  lossPerGame: number | null;
  types: Array<{ label: string; perGame: number }>;
  mutedBy: number;
  muted: number;
  oppPerGame: number | null;
}

export function comms(list: Joined[]): Comms | null {
  if (!list.length) return null;
  const wins = list.filter((j) => j.g.win);
  const losses = list.filter((j) => !j.g.win);
  const opp = list.filter((j) => j.r.opp);
  return {
    games: list.length,
    perGame: perGame(list, (j) => pingsOf(j.r.me)),
    perMin: perMin(list, (j) => pingsOf(j.r.me)),
    winPerGame: wins.length ? perGame(wins, (j) => pingsOf(j.r.me)) : null,
    lossPerGame: losses.length ? perGame(losses, (j) => pingsOf(j.r.me)) : null,
    types: PING_KEYS.map(([k, label]) => ({
      label,
      perGame: perGame(list, (j) => val(j.r.me, k)),
    }))
      .filter((t) => t.perGame > 0)
      .sort((a, b) => b.perGame - a.perGame),
    mutedBy: perGame(list, (j) => val(j.r.me, 'PLAYERS_THAT_MUTED_ME')),
    muted: perGame(list, (j) => val(j.r.me, 'PLAYERS_I_MUTED')),
    oppPerGame: opp.length ? perGame(opp, (j) => pingsOf(j.r.opp)) : null,
  };
}

export interface Mechanics {
  games: number;
  castsMin: number;
  oppCastsMin: number | null;
  keys: Array<{ key: string; perGame: number; perMin: number }>;
  spells: Array<{ name: string; perGame: number; games: number }>;
  hitsEarly: number;
  immobilize: number;
  ccChamps: number;
}

export function mechanics(list: Joined[]): Mechanics | null {
  if (!list.length) return null;
  const opp = list.filter((j) => j.r.opp);
  const spells = new Map<number, { uses: number; games: number }>();
  for (const j of list) {
    for (const [idKey, castKey] of [
      ['SUMMONER_SPELL_1', 'SUMMON_SPELL1_CAST'],
      ['SUMMONER_SPELL_2', 'SUMMON_SPELL2_CAST'],
    ] as const) {
      const id = val(j.r.me, idKey);
      if (!id) continue;
      const hit = spells.get(id) ?? { uses: 0, games: 0 };
      hit.uses += val(j.r.me, castKey);
      hit.games++;
      spells.set(id, hit);
    }
  }
  return {
    games: list.length,
    castsMin: perMin(list, (j) => castsOf(j.r.me)),
    oppCastsMin: opp.length ? perMin(opp, (j) => castsOf(j.r.opp)) : null,
    keys: (['SPELL1_CAST', 'SPELL2_CAST', 'SPELL3_CAST', 'SPELL4_CAST'] as const).map((k, i) => ({
      key: 'QWER'[i]!,
      perGame: perGame(list, (j) => val(j.r.me, k)),
      perMin: perMin(list, (j) => val(j.r.me, k)),
    })),
    spells: [...spells]
      .map(([id, s]) => ({
        name: spellName(id),
        perGame: s.uses / s.games,
        games: s.games,
      }))
      .sort((a, b) => b.games - a.games)
      .slice(0, 4),
    hitsEarly: perGame(list, (j) => val(j.r.me, 'Missions_ChampionsHitWithAbilitiesEarlyGame')),
    immobilize: perGame(list, (j) => val(j.r.me, 'Missions_ImmobilizeChampions')),
    ccChamps: perGame(list, (j) => val(j.r.me, 'TOTAL_TIME_CROWD_CONTROL_DEALT_TO_CHAMPIONS')),
  };
}

export interface Duel {
  label: string;
  me: number;
  opp: number | null;
  digits: number;
  lowerIsBetter?: boolean;
}

export interface Laning {
  games: number;
  rows: Duel[];
  splits: Array<Split & { label: string }>;
}

export function laning(list: Joined[]): Laning | null {
  if (!list.length) return null;
  const opp = list.filter((j) => j.r.opp);
  const duel = (label: string, f: (l: RoflLine | null | undefined) => number, digits = 1, lowerIsBetter = false): Duel => ({
    label,
    me: perGame(list, (j) => f(j.r.me)),
    opp: opp.length ? perGame(opp, (j) => f(j.r.opp)) : null,
    digits,
    lowerIsBetter,
  });
  const plates = (j: Joined) => val(j.r.me, 'Missions_TurretPlatesDestroyed');
  const early = (j: Joined) => val(j.r.me, 'Missions_TakedownsBefore15Min');
  const lowTaken = list.filter((j) => lessIsBetterTaken(j.r.pos as Position)).length * 2 > list.length;
  const rows = [
    duel('PLATES', (l) => val(l, 'Missions_TurretPlatesDestroyed')),
    duel('PLATE GOLD', (l) => val(l, 'Missions_GoldFromTurretPlatesTaken'), 0),
    duel('TAKEDOWNS < 15', (l) => val(l, 'Missions_TakedownsBefore15Min')),
    duel('DIVE TAKEDOWNS', (l) => val(l, 'Missions_TakedownsUnderTurret')),
    duel('TOWER DMG TAKEN', (l) => val(l, 'TOTAL_DAMAGE_TAKEN_FROM_BUILDINGS'), 0, true),
    duel('CHAMP DMG TAKEN', (l) => val(l, 'TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS'), 0, lowTaken),
    duel('ENEMY JUNGLE CS', (l) => val(l, 'NEUTRAL_MINIONS_KILLED_ENEMY_JUNGLE')),
    duel('CANNONS', (l) => val(l, 'Missions_CannonMinionsKilled')),
    duel('XP', (l) => val(l, 'EXP'), 0),
  ];
  const splits = [
    splitOf(
      'plates2',
      '2+ PLATES',
      list.filter((j) => plates(j) >= 2),
    ),
    splitOf(
      'plates0',
      'NO PLATES',
      list.filter((j) => plates(j) === 0),
    ),
    splitOf(
      'early2',
      '2+ TAKEDOWNS < 15',
      list.filter((j) => early(j) >= 2),
    ),
    splitOf(
      'early0',
      'NO TAKEDOWN < 15',
      list.filter((j) => early(j) === 0),
    ),
    splitOf(
      'outplate',
      'MORE PLATES THAN OPP.',
      opp.filter((j) => plates(j) > val(j.r.opp, 'Missions_TurretPlatesDestroyed')),
    ),
  ].filter((s) => s.games > 0);
  return { games: list.length, rows, splits };
}

export interface Objectives {
  games: number;
  cells: Array<[string, string, number, number, string?]>;
  steals: number;
  splits: Array<Split & { label: string }>;
}

export function objectives(list: Joined[]): Objectives | null {
  if (!list.length) return null;
  const epic = (j: Joined) => val(j.r.me, 'Missions_TakedownEpicMonsters');
  const big = (j: Joined) => val(j.r.me, 'Missions_TakedownBaronsElderDragons');
  const secured = (['DRAGON_KILLS', 'BARON_KILLS', 'RIFT_HERALD_KILLS', 'HORDE_KILLS'] as const).map((k) => perGame(list, (j) => val(j.r.me, k)));
  const [dragons, barons, heralds, grubs] = secured as [number, number, number, number];
  const steals = total(list, (j) => val(j.r.me, 'OBJECTIVES_STOLEN') + val(j.r.me, 'OBJECTIVES_STOLEN_ASSISTS'));
  return {
    games: list.length,
    cells: [
      ['EPIC TAKEDOWNS', 'PER GAME', perGame(list, epic), 1],
      ['EPIC SECURED', 'PER GAME', dragons + barons + heralds + grubs, 1, `LAST HITS / GAME · DRAGONS ${dec(dragons)} · BARONS ${dec(barons)} · HERALDS ${dec(heralds)} · GRUBS ${dec(grubs)}`],
      ['DRAGONS', 'PER GAME', perGame(list, (j) => val(j.r.me, 'Missions_TakedownDragons')), 1],
      ['DRAGONS SECURED', 'PER GAME', dragons, 1],
      ['BARON / ELDER', 'PER GAME', perGame(list, big), 2],
      ['STRUCTURES', 'PER GAME', perGame(list, (j) => val(j.r.me, 'TURRET_TAKEDOWNS') + val(j.r.me, 'BARRACKS_TAKEDOWNS')), 1],
      ['STRUCTURE GOLD', 'PER GAME', perGame(list, (j) => val(j.r.me, 'Missions_GoldFromStructuresDestroyed')), 0],
      ['EPIC DMG', 'PER MIN', perMin(list, (j) => val(j.r.me, 'TOTAL_DAMAGE_DEALT_TO_EPIC_MONSTERS')), 0],
    ],
    steals,
    splits: [
      splitOf(
        'epic3',
        '3+ EPIC TAKEDOWNS',
        list.filter((j) => epic(j) >= 3),
      ),
      splitOf(
        'epic0',
        'NO EPIC TAKEDOWN',
        list.filter((j) => epic(j) === 0),
      ),
      splitOf(
        'baron',
        'IN A BARON / ELDER',
        list.filter((j) => big(j) > 0),
      ),
      splitOf(
        'steal',
        'WITH A STEAL',
        list.filter((j) => val(j.r.me, 'OBJECTIVES_STOLEN') + val(j.r.me, 'OBJECTIVES_STOLEN_ASSISTS') > 0),
      ),
    ].filter((s) => s.games > 0),
  };
}

export interface Sustain {
  games: number;
  selfMin: number;
  allyMin: number;
  shieldMin: number;
  allyShare: number;
  units: number;
  pickups: number;
  oppAllyMin: number | null;
}

export function sustain(list: Joined[]): Sustain | null {
  if (!list.length) return null;
  const self = (l: RoflLine | null | undefined) => Math.max(0, val(l, 'TOTAL_HEAL') - val(l, 'TOTAL_HEAL_ON_TEAMMATES'));
  const allHeal = total(list, (j) => val(j.r.me, 'TOTAL_HEAL'));
  const opp = list.filter((j) => j.r.opp);
  return {
    games: list.length,
    selfMin: perMin(list, (j) => self(j.r.me)),
    allyMin: perMin(list, (j) => val(j.r.me, 'TOTAL_HEAL_ON_TEAMMATES')),
    shieldMin: perMin(list, (j) => val(j.r.me, 'TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES')),
    allyShare: allHeal > 0 ? total(list, (j) => val(j.r.me, 'TOTAL_HEAL_ON_TEAMMATES')) / allHeal : 0,
    units: perGame(list, (j) => val(j.r.me, 'TOTAL_UNITS_HEALED')),
    pickups: perGame(list, (j) => val(j.r.me, 'Missions_HealingFromLevelObjects')),
    oppAllyMin: opp.length ? perMin(opp, (j) => val(j.r.opp, 'TOTAL_HEAL_ON_TEAMMATES') + val(j.r.opp, 'TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES')) : null,
  };
}

export interface Uptime {
  games: number;
  deadShare: number;
  deadPerGame: number;
  longestLife: number;
  latency: number | null;
  disconnected: number;
  afk: number;
  splits: Array<Split & { label: string }>;
}

export function uptime(list: Joined[]): Uptime | null {
  if (!list.length) return null;
  const dead = (j: Joined) => val(j.r.me, 'TOTAL_TIME_SPENT_DEAD');
  const share = (j: Joined) => dead(j) / Math.max(1, j.r.seconds || j.g.minutes * 60);
  const pinged = list.filter((j) => val(j.r.me, 'PING') > 0);
  return {
    games: list.length,
    deadShare:
      total(list, dead) /
      Math.max(
        1,
        total(list, (j) => j.r.seconds || j.g.minutes * 60),
      ),
    deadPerGame: perGame(list, dead),
    longestLife: perGame(list, (j) => val(j.r.me, 'LONGEST_TIME_SPENT_LIVING')),
    latency: pinged.length ? perGame(pinged, (j) => val(j.r.me, 'PING')) : null,
    disconnected: total(list, (j) => val(j.r.me, 'TIME_SPENT_DISCONNECTED')),
    afk: list.filter((j) => val(j.r.me, 'WAS_AFK') > 0).length,
    splits: [
      splitOf(
        'dead10',
        'DEAD UNDER 10%',
        list.filter((j) => share(j) < 0.1),
      ),
      splitOf(
        'dead20',
        'DEAD OVER 20%',
        list.filter((j) => share(j) > 0.2),
      ),
    ].filter((s) => s.games > 0),
  };
}

export interface Warding {
  games: number;
  placed: number;
  useful: number;
  usefulShare: number | null;
  control: number;
  usefulControlShare: number | null;
  bought: number;
  oppUsefulShare: number | null;
}

const shareOf = (list: Joined[], part: (j: Joined) => number, whole: (j: Joined) => number) => {
  const w = total(list, whole);
  return w > 0 ? Math.min(1, total(list, part) / w) : null;
};

export function warding(list: Joined[]): Warding | null {
  if (!list.length) return null;
  const opp = list.filter((j) => j.r.opp);
  return {
    games: list.length,
    placed: perGame(list, (j) => val(j.r.me, 'WARD_PLACED')),
    useful: perGame(list, (j) => val(j.r.me, 'Missions_PlaceUsefulWards')),
    usefulShare: shareOf(
      list,
      (j) => val(j.r.me, 'Missions_PlaceUsefulWards'),
      (j) => val(j.r.me, 'WARD_PLACED'),
    ),
    control: perGame(list, (j) => val(j.r.me, 'WARD_PLACED_DETECTOR')),
    usefulControlShare: shareOf(
      list,
      (j) => val(j.r.me, 'Missions_PlaceUsefulControlWards'),
      (j) => val(j.r.me, 'WARD_PLACED_DETECTOR'),
    ),
    bought: perGame(list, (j) => j.g.controlWards),
    oppUsefulShare: opp.length
      ? shareOf(
          opp,
          (j) => val(j.r.opp, 'Missions_PlaceUsefulWards'),
          (j) => val(j.r.opp, 'WARD_PLACED'),
        )
      : null,
  };
}

export interface ItemDamage {
  games: number;
  perGame: number;
  share: number | null;
  oppPerGame: number | null;
  winPerGame: number | null;
  lossPerGame: number | null;
}

export function itemDamage(list: Joined[]): ItemDamage | null {
  if (!list.length) return null;
  const dmg = (j: Joined) => val(j.r.me, 'Missions_DamageToChampsWithItems');
  const champ = (j: Joined) => val(j.r.me, 'TOTAL_DAMAGE_DEALT_TO_CHAMPIONS') || j.g.dmg;
  const wins = list.filter((j) => j.g.win);
  const losses = list.filter((j) => !j.g.win);
  const opp = list.filter((j) => j.r.opp);
  return {
    games: list.length,
    perGame: perGame(list, dmg),
    share: shareOf(list, dmg, champ),
    oppPerGame: opp.length ? perGame(opp, (j) => val(j.r.opp, 'Missions_DamageToChampsWithItems')) : null,
    winPerGame: wins.length ? perGame(wins, dmg) : null,
    lossPerGame: losses.length ? perGame(losses, dmg) : null,
  };
}

export function replayContrast(list: Joined[]): Contrast[] {
  const wins = list.filter((j) => j.g.win);
  const losses = list.filter((j) => !j.g.win);
  if (!wins.length || !losses.length) return [];
  const row = (label: string, f: (j: Joined) => number, per: 'game' | 'min', digits: number, lowerIsBetter = false): Contrast => {
    const m = per === 'min' ? perMin : perGame;
    return {
      label,
      win: m(wins, f),
      loss: m(losses, f),
      digits,
      lowerIsBetter,
    };
  };
  return [
    row('PINGS / MIN', (j) => pingsOf(j.r.me), 'min', 2),
    row('CASTS / MIN', (j) => castsOf(j.r.me), 'min', 1),
    row('PLATES', (j) => val(j.r.me, 'Missions_TurretPlatesDestroyed'), 'game', 1),
    row('TAKEDOWNS < 15', (j) => val(j.r.me, 'Missions_TakedownsBefore15Min'), 'game', 1),
    row('EPIC TAKEDOWNS', (j) => val(j.r.me, 'Missions_TakedownEpicMonsters'), 'game', 1),
    row('CONTROL WARDS', (j) => val(j.r.me, 'WARD_PLACED_DETECTOR'), 'game', 1),
    row('TOWER DMG TAKEN', (j) => val(j.r.me, 'TOTAL_DAMAGE_TAKEN_FROM_BUILDINGS'), 'game', 0, true),
    row('TIME DEAD', (j) => val(j.r.me, 'TOTAL_TIME_SPENT_DEAD'), 'game', 0, true),
  ];
}

export const bagOf = (g: SoloGame, r: RoflGame | undefined): StatBag => ({
  ...g.perks,
  totalDamageDealtToChampions: g.dmg,
  totalHeal: g.heal,
  damageSelfMitigated: g.mitigated,
  goldEarned: g.gold,
  damageDealtToTurrets: g.turretDmg,
  totalHealsOnTeammates: r?.me.TOTAL_HEAL_ON_TEAMMATES,
  totalDamageShieldedOnTeammates: r?.me.TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES,
});

export interface KeystoneRow extends Split {
  id: number;
  name: string;
  icon: string;
  main: {
    label: string;
    perGame: number;
    share: number | null;
    kind: string;
  } | null;
}

export interface RuneReport {
  games: number;
  totals: KindTotal[];
  keystones: KeystoneRow[];
  selfHealKnown: number;
}

export function runeReport(games: SoloGame[], info: Map<number, RuneInfo>, rofl: Map<number, RoflGame>): RuneReport | null {
  const rows = games
    .map((g) => {
      const st = bagOf(g, rofl.get(g.id));
      return { g, st, yields: runeYields(st, info) };
    })
    .filter((r) => r.yields.length);
  if (!rows.length) return null;
  const byKey = new Map<number, typeof rows>();
  for (const r of rows) {
    const key = r.yields.find((y) => y.slot === 0);
    if (key) byKey.set(key.id, [...(byKey.get(key.id) ?? []), r]);
  }
  const keystones = [...byKey]
    .map(([id, list]): KeystoneRow => {
      const first = list[0]!.yields.find((y) => y.slot === 0)!;
      const mainPart = first.parts.find((p) => p.kind !== 'other' && p.kind !== 'time') ?? null;
      const main = mainPart
        ? (() => {
            const kind = mainPart.kind;
            const t = kindTotals(
              list.map((r) => ({
                st: r.st,
                yields: r.yields.filter((y) => y.slot === 0),
              })),
            );
            const hit = t.find((x) => x.kind === kind);
            return {
              label: mainPart.label.toUpperCase(),
              kind,
              perGame: (hit?.value ?? 0) / list.length,
              share: hit?.share ?? null,
            };
          })()
        : null;
      return {
        key: String(id),
        id,
        name: first.name,
        icon: first.icon,
        games: list.length,
        wins: list.filter((r) => r.g.win).length,
        main,
      };
    })
    .sort((a, b) => b.games - a.games || b.wins - a.wins);
  return {
    games: rows.length,
    totals: kindTotals(rows),
    keystones,
    selfHealKnown: rows.filter((r) => typeof r.st.totalHealsOnTeammates === 'number').length,
  };
}
