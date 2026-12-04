import { getJson } from '../screens/profile/data';

export type YieldKind = 'damage' | 'structure' | 'heal' | 'allyHeal' | 'shield' | 'mitigation' | 'gold' | 'mana' | 'time' | 'other';

interface PartSpec {
  label: string;
  vars: number[];
  kind: YieldKind;
  unit: '' | 's' | '%';
}
export interface RuneInfo {
  id: number;
  name: string;
  icon: string;
  parts: PartSpec[];
}
export interface RunePart {
  label: string;
  value: number;
  kind: YieldKind;
  unit: '' | 's' | '%';
}
export interface RuneYield {
  id: number;
  slot: number;
  name: string;
  icon: string;
  parts: RunePart[];
}

const DEMOLISH = 8446;

function kindOf(id: number, label: string, timed: boolean): YieldKind {
  if (timed || /\btime\b|seconds|duration/i.test(label)) return 'time';
  if (/\//.test(label) && /damage|heal|shield/i.test(label)) return 'other';
  if (/block|mitigat|reduced/i.test(label)) return 'mitigation';
  if (/shield/i.test(label)) return 'shield';
  if (/ally heal/i.test(label)) return 'allyHeal';
  if (/heal|health restored/i.test(label)) return 'heal';
  if (/gold/i.test(label)) return 'gold';
  if (/mana|resource/i.test(label)) return 'mana';
  if (/damage/i.test(label)) return id === DEMOLISH ? 'structure' : 'damage';
  return 'other';
}

export function parseStatDescs(id: number, descs: string[]): PartSpec[] {
  const segs = descs
    .flatMap((d) => d.split(/<br\s*\/?>/i))
    .map((s) => s.replace(/<[^>]+>/g, '').trim())
    .filter((s) => /@eogvar\d@/.test(s));
  const specs = segs.map((seg): PartSpec => {
    const vars = [...seg.matchAll(/@eogvar(\d)@/g)].map((m) => Number(m[1]));
    const timed = /@eogvar\d@:@eogvar\d@/.test(seg);
    const label = (seg.includes(':') ? seg.slice(0, seg.indexOf(':')) : seg.slice(0, seg.indexOf('@'))).trim();
    const unit = timed || /@eogvar\d@s\b|@eogvar\d@\s*seconds/i.test(seg) ? 's' : /@eogvar\d@%/.test(seg) ? '%' : '';
    return {
      label,
      vars: timed ? vars.slice(0, 2) : vars.slice(0, 1),
      kind: kindOf(id, label, unit === 's'),
      unit,
    };
  });
  const used = new Map<number, number>();
  for (const s of specs) for (const v of s.vars) used.set(v, (used.get(v) ?? 0) + 1);
  return specs.filter((s) => !(s.vars.length === 2 && s.vars.some((v) => (used.get(v) ?? 0) > 1)));
}

let infos: Promise<Map<number, RuneInfo>> | null = null;
export const runeInfos = (): Promise<Map<number, RuneInfo>> =>
  (infos ??= getJson<
    Array<{
      id: number;
      name?: string;
      iconPath?: string;
      endOfGameStatDescs?: string[];
    }>
  >('/lol-game-data/assets/v1/perks.json').then((list) => {
    const map = new Map<number, RuneInfo>();
    for (const p of Array.isArray(list) ? list : [])
      map.set(p.id, {
        id: p.id,
        name: p.name ?? '',
        icon: p.iconPath ?? '',
        parts: parseStatDescs(p.id, p.endOfGameStatDescs ?? []),
      });
    if (!map.size) infos = null;
    return map;
  }));

export type StatBag = Record<string, number | undefined>;

export function runeYields(st: StatBag, info: Map<number, RuneInfo>): RuneYield[] {
  const out: RuneYield[] = [];
  for (let slot = 0; slot < 6; slot++) {
    const id = st[`perk${slot}`];
    if (!id) continue;
    const r = info.get(id);
    if (!r) continue;
    const vars = [0, st[`perk${slot}Var1`] ?? 0, st[`perk${slot}Var2`] ?? 0, st[`perk${slot}Var3`] ?? 0];
    const parts = r.parts.map((p): RunePart => ({
      label: p.label,
      kind: p.kind,
      unit: p.unit,
      value: p.vars.length === 2 ? vars[p.vars[0]!]! * 60 + vars[p.vars[1]!]! : vars[p.vars[0]!]!,
    }));
    out.push({ id, slot, name: r.name, icon: r.icon, parts });
  }
  return out;
}

export const SHARE_KINDS = ['damage', 'heal', 'allyHeal', 'shield', 'mitigation', 'gold', 'structure', 'mana'] as const;
export type ShareKind = (typeof SHARE_KINDS)[number];

export const KIND_LABEL: Record<ShareKind, string> = {
  damage: 'DAMAGE',
  heal: 'HEALING',
  allyHeal: 'ALLY HEALING',
  shield: 'SHIELDING',
  mitigation: 'MITIGATION',
  gold: 'GOLD',
  structure: 'TOWER DAMAGE',
  mana: 'MANA',
};

export const selfHeal = (st: StatBag): number | undefined => {
  const all = st.totalHeal;
  if (typeof all !== 'number') return undefined;
  const ally = st.totalHealsOnTeammates;
  return typeof ally === 'number' ? Math.max(0, all - ally) : all;
};

export const KIND_BASE: Record<ShareKind, { of: string; get: (st: StatBag) => number | undefined }> = {
  damage: {
    of: 'OF YOUR CHAMPION DAMAGE',
    get: (st) => st.totalDamageDealtToChampions,
  },
  heal: { of: 'OF YOUR SELF-HEALING', get: selfHeal },
  allyHeal: {
    of: 'OF YOUR HEALING ON ALLIES',
    get: (st) => st.totalHealsOnTeammates,
  },
  shield: {
    of: 'OF YOUR SHIELDING ON ALLIES',
    get: (st) => st.totalDamageShieldedOnTeammates,
  },
  mitigation: {
    of: 'OF YOUR SELF-MITIGATED DAMAGE',
    get: (st) => st.damageSelfMitigated,
  },
  gold: { of: 'OF YOUR GOLD', get: (st) => st.goldEarned },
  structure: {
    of: 'OF YOUR TOWER DAMAGE',
    get: (st) => st.damageDealtToTurrets,
  },
  mana: { of: 'RESTORED OR GAINED', get: () => undefined },
};

export interface KindTotal {
  kind: ShareKind;
  value: number;
  base: number | null;
  share: number | null;
}

export function kindTotals(rows: Array<{ yields: RuneYield[]; st: StatBag }>): KindTotal[] {
  const out: KindTotal[] = [];
  for (const kind of SHARE_KINDS) {
    let value = 0;
    let base = 0;
    let withBase = 0;
    let rated = 0;
    for (const { yields, st } of rows) {
      const v = yields.reduce((t, y) => t + y.parts.filter((p) => p.kind === kind).reduce((s, p) => s + p.value, 0), 0);
      value += v;
      const b = KIND_BASE[kind].get(st);
      if (typeof b === 'number' && b > 0) {
        base += b;
        withBase += v;
        rated++;
      }
    }
    if (value <= 0) continue;
    const share = rated && base > 0 ? withBase / base : null;
    out.push({
      kind,
      value,
      base: rated ? base : null,
      share: share !== null && share <= 1 ? share : null,
    });
  }
  return out;
}

const SPELLS: Record<number, string> = {
  1: 'CLEANSE',
  3: 'EXHAUST',
  4: 'FLASH',
  6: 'GHOST',
  7: 'HEAL',
  11: 'SMITE',
  12: 'TELEPORT',
  13: 'CLARITY',
  14: 'IGNITE',
  21: 'BARRIER',
  32: 'MARK',
};
export const spellName = (id: number) => SPELLS[id] ?? `SPELL ${id}`;
