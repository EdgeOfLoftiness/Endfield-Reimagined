import { useState } from 'preact/hooks';
import { big, champIcon, clock, dec, int, isNum, pct, signed } from '../format';
import { avg, csAt, lessIsBetterTaken, POS_LABEL, rank, S, type Player, type Position, type Timeline } from './model';

type Metric = (p: Player) => number | null | undefined;

function Place({ all, me, f, low }: { all: Player[]; me: Player; f: Metric; low?: boolean }) {
  const r = rank(all, f, me, low);
  return r ? (
    <em class="ef-pgr-rank" data-rank={r <= 3 ? String(r) : 'n'}>
      {`#${r}`}
      <small>{`/${all.length}`}</small>
    </em>
  ) : null;
}

const who = (p: Player) => `${p.name || 'Player'} · ${p.champName || `#${p.champ}`}`;

function Mini({ rows }: { rows: Array<[string, number | undefined, (v: number) => string]> }) {
  return (
    <dl class="ef-pgr-mini">
      {rows.map(([k, v, f]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{f(v!)}</dd>
        </div>
      ))}
    </dl>
  );
}

const withValue = <T extends [string, number | null | undefined, ...unknown[]]>(rows: T[]): T[] => rows.filter((r) => isNum(r[1]));

type Part = [string, number | undefined];

export function ConvPanel({ me, all }: { me: Player; all: Player[] }) {
  const dealt = S(me, 'totalDamageDealtToChampions');
  const taken = S(me, 'totalDamageTaken');
  if (!isNum(dealt) || !isNum(taken)) return null;
  const mit = S(me, 'damageSelfMitigated');
  const parts = (keys: string[], total: number): Part[] => {
    const vals = keys.map((k) => S(me, k));
    if (vals.some((v) => !isNum(v)) || !total) return [['all', total]];
    return [['phys', vals[0]], ['magic', vals[1]], ['true', vals[2]]];
  };
  const dealtParts = parts(['physicalDamageDealtToChampions', 'magicDamageDealtToChampions', 'trueDamageDealtToChampions'], dealt);
  const takenParts = parts(['physicalDamageTaken', 'magicalDamageTaken', 'trueDamageTaken'], taken);
  const scale = Math.max(1, dealt, taken + (mit ?? 0));
  const seg = ([t, v]: Part, total: number) =>
    v && v > 0 ? <i key={t} data-t={t} style={{ width: `${((v / scale) * 100).toFixed(2)}%` }} title={t === 'all' ? '' : `${t.toUpperCase()} ${int.format(v)} · ${pct(v / Math.max(1, total))}`} /> : null;
  const conv = me.m.conv;
  const lobby = avg(all, (p) => p.m.conv);
  const mix = (list: Part[], total: number) =>
    list.length > 1 ? (
      <small class="ef-pgr-mix">
        {list
          .filter(([, v]) => (v ?? 0) > 0)
          .map(([t, v]) => (
            <span key={t} data-t={t}>
              {pct(v! / Math.max(1, total))}
            </span>
          ))}
      </small>
    ) : null;
  const mitigated = isNum(mit) && mit > 0;
  const heal = S(me, 'totalHeal');
  const ally = S(me, 'totalHealsOnTeammates');
  const healRows: Array<[string, number | undefined, (v: number) => string]> =
    isNum(heal) && isNum(ally)
      ? [['SELF HEAL', Math.max(0, heal - ally), big], ...(ally > 0 ? ([['ALLY HEAL', ally, big]] as Array<[string, number | undefined, (v: number) => string]>) : [])]
      : [['ALL HEAL', heal, big]];
  const extra = withValue<[string, number | undefined, (v: number) => string]>([
    ['DMG / LIFE', me.m.perLife, big],
    ...healRows,
    ['TIME DEAD', S(me, 'totalTimeSpentDead'), clock],
    ['DMG / MIN', me.m.dpm, (v) => int.format(Math.round(v))],
  ]).slice(0, 3);
  return (
    <section class="ef-pgr-panel" data-kind="conv">
      <h4>
        DAMAGE CONVERSION <small>DEALT ÷ TAKEN</small>
      </h4>
      <div class="ef-pgr-big">
        <b>
          {dec(conv, 2)}
          <i>×</i>
        </b>
        <span>
          <Place all={all} me={me} f={(p) => p.m.conv} />
          <small>{`LOBBY AVG ${dec(lobby, 2)}×`}</small>
        </span>
      </div>
      <p class="ef-pgr-say">
        {isNum(conv) ? (
          conv >= 1 ? (
            <>
              You dealt <b>{dec(conv, 2)}</b> damage to champions for every 1 you took.
            </>
          ) : (
            <>
              You took <b>{dec(1 / conv, 2)}</b> damage for every 1 you dealt to champions.
            </>
          )
        ) : null}
      </p>
      <div class="ef-pgr-bars">
        <div class="ef-pgr-bar">
          <span>DEALT</span>
          <div class="ef-pgr-track">{dealtParts.map((x) => seg(x, dealt))}</div>
          <b>{big(dealt)}</b>
          {mix(dealtParts, dealt)}
        </div>
        <div class="ef-pgr-bar">
          <span>TAKEN</span>
          <div class="ef-pgr-track">
            {takenParts.map((x) => seg(x, taken))}
            {mitigated ? <i data-t="mitig" style={{ width: `${((mit / scale) * 100).toFixed(2)}%` }} title={`SELF-MITIGATED ${int.format(mit)}`} /> : null}
          </div>
          <b>{big(taken)}</b>
          {mix(takenParts, taken)}
        </div>
      </div>
      <ul class="ef-pgr-legend">
        {dealtParts.length > 1 || takenParts.length > 1 ? (
          <>
            <li data-t="phys">PHYSICAL</li>
            <li data-t="magic">MAGIC</li>
            <li data-t="true">TRUE</li>
          </>
        ) : null}
        {mitigated ? (
          <li data-t="mitig">
            MITIGATED <b>{big(mit)}</b>
          </li>
        ) : null}
      </ul>
      <Mini rows={extra} />
    </section>
  );
}

export function GoldPanel({ me, all, timeline }: { me: Player; all: Player[]; timeline: Timeline | null }) {
  const dpg = me.m.dpg;
  if (!isNum(dpg)) return null;
  const ds = me.m.dmgShare;
  const gs = me.m.goldShare;
  const ks = me.m.killShare;
  const gap = isNum(ds) && isNum(gs) ? (ds - gs) * 100 : undefined;
  const teamSize = all.filter((p) => p.squad === me.squad).length || 5;
  const even = 1 / teamSize;
  const share = (label: string, v: number | undefined) =>
    isNum(v) ? (
      <div class="ef-pgr-bar" key={label}>
        <span>{label}</span>
        <div class="ef-pgr-track" style={{ '--even': `${(even * 100).toFixed(2)}%` }}>
          <i data-t="share" style={{ width: `${Math.min(100, v * 100).toFixed(2)}%` }} />
        </div>
        <b>{pct(v, 1)}</b>
      </div>
    ) : null;
  const extra = withValue<[string, number | undefined, (v: number) => string]>([
    ['GOLD / MIN', me.m.gpm, (v) => int.format(Math.round(v))],
    ['CS / MIN', me.m.cspm, (v) => dec(v, 1)],
    ['CS @10', (timeline?.frames?.length ?? 0) > 10 ? csAt(timeline, me, 10) : undefined, (v) => int.format(v)],
  ]);
  const sign = !isNum(gap) ? '' : Math.abs(gap) < 2 ? 'even' : gap > 0 ? 'up' : 'down';
  const gapText = isNum(gap) ? (Math.abs(gap) < 0.05 ? '±0.0' : `${gap > 0 ? '+' : '−'}${dec(Math.abs(gap), 1)}`) : '';
  return (
    <section class="ef-pgr-panel" data-kind="gold">
      <h4>
        GOLD CONVERSION <small>DAMAGE PER GOLD</small>
      </h4>
      <div class="ef-pgr-big">
        <b>{dec(dpg, 2)}</b>
        <span>
          <Place all={all} me={me} f={(p) => p.m.dpg} />
          <small>{`LOBBY AVG ${dec(avg(all, (p) => p.m.dpg), 2)}`}</small>
        </span>
        {gapText ? (
          <em class="ef-pgr-gap" data-sign={sign} title="Damage share minus gold share">
            {gapText}
            <small>PTS</small>
          </em>
        ) : null}
      </div>
      <p class="ef-pgr-say">
        {isNum(gap) ? (
          Math.abs(gap) < 2 ? (
            'Your share of team damage matched your share of team gold.'
          ) : (
            <>
              Your share of team damage ran <b>{`${dec(Math.abs(gap), 1)} pts ${gap > 0 ? 'above' : 'below'}`}</b> your share of team gold.
            </>
          )
        ) : null}
      </p>
      <div class="ef-pgr-bars" data-kind="share">
        {share('GOLD SHARE', gs)}
        {share('DMG SHARE', ds)}
        {share('KILL SHARE', ks)}
      </div>
      <p class="ef-pgr-note">{`Share of your team's total · tick = even split (${pct(even)}).`}</p>
      <Mini rows={extra} />
    </section>
  );
}

function Face({ p, side }: { p: Player; side: 'me' | 'opp' }) {
  return (
    <figure data-side={side}>
      <img src={champIcon(p.champ)} alt="" />
      <figcaption>
        <b>{p.champName || p.name}</b>
        <small>{p.name}</small>
      </figcaption>
    </figure>
  );
}

const DUEL_ROWS: Array<[string, Metric, (v: number) => string]> = [
  ['DAMAGE', (p) => S(p, 'totalDamageDealtToChampions'), big],
  ['DMG TAKEN', (p) => S(p, 'totalDamageTaken'), big],
  ['GOLD', (p) => S(p, 'goldEarned'), big],
  ['CS', (p) => p.m.cs, (v) => int.format(v)],
  ['VISION', (p) => S(p, 'visionScore'), (v) => int.format(v)],
  ['KDA', (p) => p.m.kda, (v) => dec(v, 2)],
];
const SUPPORT_DUEL_ROWS: Array<[string, Metric, (v: number) => string]> = [
  ['VISION', (p) => S(p, 'visionScore'), (v) => int.format(v)],
  ['WARDS PLACED', (p) => S(p, 'wardsPlaced'), (v) => int.format(v)],
  ['WARDS CLEARED', (p) => S(p, 'wardsKilled'), (v) => int.format(v)],
  ['KILL PART.', (p) => p.m.kp, (v) => pct(v)],
  ['CC TIME', (p) => S(p, 'timeCCingOthers'), (v) => `${int.format(v)}s`],
  ['ASSISTS', (p) => S(p, 'assists'), (v) => int.format(v)],
];

export function DuelPanel({ me, opp, timeline }: { me: Player; opp: Player; timeline: Timeline | null }) {
  const support = me.pos === 'UTILITY';
  const rows = (support ? SUPPORT_DUEL_ROWS : DUEL_ROWS).map(([label, f, fmt]) => {
    const a = f(me);
    const b = f(opp);
    if (!isNum(a) || !isNum(b) || a + b <= 0) return null;
    const share = a / (a + b);
    return (
      <li key={label} data-lead={a > b ? 'me' : b > a ? 'opp' : 'even'}>
        <b>{fmt(a)}</b>
        <span class="ef-pgr-tug" style={{ '--a': `${(share * 100).toFixed(2)}%` }}>
          <i />
        </span>
        <b>{fmt(b)}</b>
        <small>{label}</small>
      </li>
    );
  });
  const frames = timeline?.frames ?? [];
  const minute = frames.length > 15 ? 15 : frames.length > 10 ? 10 : 0;
  let at = null;
  if (minute && me.pid && opp.pid) {
    const frame = (p: Player) => frames[minute]!.participantFrames?.[String(p.pid)];
    const a = frame(me);
    const b = frame(opp);
    if (a && b) {
      const chip = (label: string, v: number) => (
        <span data-sign={v > 0 ? 'up' : v < 0 ? 'down' : 'even'}>
          <small>{label}</small>
          {signed(v)}
        </span>
      );
      at = (
        <p class="ef-pgr-at">
          <b>{`@${minute}:00`}</b>
          {chip('GOLD', (a.totalGold ?? 0) - (b.totalGold ?? 0))}
          {support ? null : chip('CS', (a.minionsKilled ?? 0) + (a.jungleMinionsKilled ?? 0) - ((b.minionsKilled ?? 0) + (b.jungleMinionsKilled ?? 0)))}
          {chip('XP', (a.xp ?? 0) - (b.xp ?? 0))}
        </p>
      );
    }
  }
  return (
    <section class="ef-pgr-panel" data-kind="duel" style={{ '--ef-opp': `var(--ef-pg-${opp.team === 100 ? 'blue' : 'red'})` }}>
      <h4>
        LANE DUEL <small>{`${(me.pos && POS_LABEL[me.pos]) ?? ''} · YOU ◆ VS ${(opp.champName || 'OPPONENT').toUpperCase()}`}</small>
      </h4>
      <div class="ef-pgr-vs">
        <Face p={me} side="me" />
        <em>VS</em>
        <Face p={opp} side="opp" />
      </div>
      <ul class="ef-pgr-duel">{rows}</ul>
      {at}
    </section>
  );
}

export function ImpactPanel({ me, all, why }: { me: Player; all: Player[]; why: string }) {
  const rows = withValue<[string, number | undefined, (v: number) => string, Metric | null]>([
    ['KILL PARTICIPATION', me.m.kp, (v) => pct(v), (p) => p.m.kp],
    ['SHARE OF TEAM DEATHS', me.m.deathShare, (v) => pct(v), null],
    ['OBJECTIVE DAMAGE', me.m.obj, big, (p) => p.m.obj],
    ['SELF-MITIGATED', S(me, 'damageSelfMitigated'), big, (p) => S(p, 'damageSelfMitigated')],
    ['CC SCORE', me.m.cc, (v) => int.format(v), (p) => p.m.cc],
    ['TIME DEAD', S(me, 'totalTimeSpentDead'), clock, null],
  ]);
  return (
    <section class="ef-pgr-panel" data-kind="impact">
      <h4>
        IMPACT <small>{why}</small>
      </h4>
      <dl class="ef-pgr-list">
        {rows.map(([k, v, f, by]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              {f(v!)}
              {by ? <Place all={all} me={me} f={by} /> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type SpreadRow = [string, Metric, (v: number) => string, ((pos: Position | null) => boolean)?];

const TAKEN: Metric = (p) => p.m.tpm;
const CHAMP_TAKEN: Metric = (p) => p.m.tpmChamps;

const SPREAD_ROWS: SpreadRow[] = [
  ['DMG / MIN', (p) => p.m.dpm, (v) => int.format(Math.round(v))],
  ['TAKEN / MIN', TAKEN, (v) => int.format(Math.round(v)), lessIsBetterTaken],
  ['GOLD / MIN', (p) => p.m.gpm, (v) => int.format(Math.round(v))],
  ['CS / MIN', (p) => p.m.cspm, (v) => dec(v, 1)],
  ['KILL PART.', (p) => p.m.kp, (v) => pct(v)],
  ['VISION / MIN', (p) => p.m.vspm, (v) => dec(v, 2)],
  ['DMG / GOLD', (p) => p.m.dpg, (v) => dec(v, 2)],
  ['CC SCORE', (p) => p.m.cc, (v) => int.format(v)],
  ['OBJ. DAMAGE', (p) => p.m.obj, big],
];
const SUPPORT_SPREAD_ROWS: SpreadRow[] = [
  ['VISION / MIN', (p) => p.m.vspm, (v) => dec(v, 2)],
  ['KILL PART.', (p) => p.m.kp, (v) => pct(v)],
  ['WARDS / MIN', (p) => p.m.wpm, (v) => dec(v, 2)],
  ['CC SCORE', (p) => p.m.cc, (v) => int.format(v)],
  ['TAKEN / MIN', TAKEN, (v) => int.format(Math.round(v))],
  ['DMG / MIN', (p) => p.m.dpm, (v) => int.format(Math.round(v))],
  ['GOLD / MIN', (p) => p.m.gpm, (v) => int.format(Math.round(v))],
  ['OBJ. DAMAGE', (p) => p.m.obj, big],
];

export function SpreadPanel({ me, opp, all }: { me: Player; opp: Player | null; all: Player[] }) {
  const order = [...all].sort((a, b) => Number(a === me) - Number(b === me) || Number(a === opp) - Number(b === opp));
  const champTaken = all.every((p) => isNum(p.m.tpmChamps));
  const rows = (me.pos === 'UTILITY' ? SUPPORT_SPREAD_ROWS : SPREAD_ROWS).map(([label, rowMetric, fmt, lowFor]) => {
    const champs = rowMetric === TAKEN && champTaken;
    const f = champs ? CHAMP_TAKEN : rowMetric;
    const vals = all.map(f);
    if (!vals.some((v) => isNum(v) && v > 0)) return null;
    const max = Math.max(...vals.filter(isNum));
    const mine = f(me);
    const low = !!lowFor?.(me.pos);
    return (
      <li key={label} data-low={low ? '' : undefined} data-champs={champs ? '' : undefined}>
        <span>
          {label}
          {champs ? <small>FROM CHAMPS</small> : null}
          {low ? <small>LESS = BETTER</small> : null}
        </span>
        <div class="ef-pgr-strip">
          {order.map((p, i) => {
            const v = f(p);
            if (!isNum(v)) return null;
            const side = p.sub > 0 ? (p.squad === me.squad ? 100 : 200) : p.team;
            return (
              <i
                key={i}
                data-team={String(side)}
                data-me={p === me ? '' : undefined}
                data-opp={p !== me && p === opp ? '' : undefined}
                style={{ left: `${((low ? 1 - v / max : v / max) * 100).toFixed(2)}%` }}
                title={`${who(p)}: ${fmt(v)}`}
              />
            );
          })}
        </div>
        <b>{isNum(mine) ? fmt(mine) : '—'}</b>
        <Place all={all} me={me} f={f} low={low} />
      </li>
    );
  });
  const arena = me.sub > 0;
  const allyDot = arena ? 100 : me.team;
  return (
    <section class="ef-pgr-panel" data-kind="spread">
      <h4>
        LOBBY SPREAD <small>EVERY PLAYER ON ONE SCALE · RIGHT = BETTER</small>
      </h4>
      <ul class="ef-pgr-spread">{rows}</ul>
      <ul class="ef-pgr-legend" data-kind="dots">
        <li data-dot="me">YOU</li>
        {opp ? <li data-dot="opp">{(opp.champName || 'LANE OPPONENT').toUpperCase()}</li> : null}
        <li data-dot={String(allyDot)}>{arena ? 'DUO' : 'ALLIES'}</li>
        <li data-dot={String(allyDot === 100 ? 200 : 100)}>{arena ? 'OTHERS' : 'ENEMIES'}</li>
      </ul>
    </section>
  );
}

const SHARE_ROWS: Array<[string, Metric]> = [
  ['DAMAGE', (p) => S(p, 'totalDamageDealtToChampions')],
  ['GOLD', (p) => S(p, 'goldEarned')],
  ['KILLS', (p) => S(p, 'kills')],
  ['DMG TAKEN', (p) => S(p, 'totalDamageTaken')],
  ['DEATHS', (p) => S(p, 'deaths')],
  ['VISION', (p) => S(p, 'visionScore')],
];

function ShareBlock({ me, squad }: { me: Player; squad: Player[] }) {
  return (
    <>
      {SHARE_ROWS.map(([label, f]) => {
        const total = squad.reduce((t, p) => t + (f(p) ?? 0), 0);
        if (!total) return null;
        return (
          <li key={label}>
            <span>{label}</span>
            <div class="ef-pgr-stack">
              {squad.map((p, i) => {
                const share = (f(p) ?? 0) / total;
                if (share <= 0) return null;
                return (
                  <i key={i} data-n={String(i % 2)} data-me={p === me ? '' : undefined} style={{ flexGrow: share.toFixed(4) }} title={`${who(p)}: ${pct(share, 1)}`}>
                    {share >= 0.07 ? <img src={champIcon(p.champ)} alt="" /> : null}
                    {share >= 0.15 ? <b>{pct(share)}</b> : null}
                  </i>
                );
              })}
            </div>
          </li>
        );
      })}
    </>
  );
}

export function SharePanel({ me, all }: { me: Player; all: Player[] }) {
  const [view, setView] = useState<'ally' | 'enemy'>('ally');
  const teams = [me.team, ...new Set(all.map((p) => p.team).filter((t) => t !== me.team))].slice(0, 2);
  if (teams.length < 2) return null;
  return (
    <section class="ef-pgr-panel" data-kind="share" data-view={view}>
      <h4>
        SQUAD SHARE <small>WHO CARRIED</small>
        <span class="ef-pgr-seg" role="group" aria-label="Team">
          <button type="button" data-v="ally" aria-pressed={view === 'ally'} onClick={() => setView('ally')}>
            Allies
          </button>
          <button type="button" data-v="enemy" aria-pressed={view === 'enemy'} onClick={() => setView('enemy')}>
            Enemies
          </button>
        </span>
      </h4>
      <ul class="ef-pgr-shares" data-team="ally" data-side={String(teams[0])} hidden={view !== 'ally'}>
        <ShareBlock me={me} squad={all.filter((p) => p.team === teams[0])} />
      </ul>
      <ul class="ef-pgr-shares" data-team="enemy" data-side={String(teams[1])} hidden={view !== 'enemy'}>
        <ShareBlock me={me} squad={all.filter((p) => p.team === teams[1])} />
      </ul>
      <p class="ef-pgr-note">{`Each bar is 100% of the team, in scoreboard order${me.team === teams[0] ? ' · gold = you' : ''}. Hover a segment for the exact share.`}</p>
    </section>
  );
}

const MULTI: Record<number, string> = { 2: 'DOUBLE KILL', 3: 'TRIPLE KILL', 4: 'QUADRA KILL', 5: 'PENTAKILL' };
const MULTI_KEY = ['', '', 'doubleKills', 'tripleKills', 'quadraKills', 'pentaKills'];

export function tagsOf(me: Player): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const multi = S(me, 'largestMultiKill') ?? 0;
  if (S(me, 'firstBloodKill')) out.push(['gold', 'FIRST BLOOD']);
  if (multi >= 2) {
    const count = S(me, MULTI_KEY[Math.min(5, multi)]!) ?? 0;
    out.push([multi >= 4 ? 'gold' : 'accent', `${MULTI[Math.min(5, multi)]}${count > 1 ? ` ×${count}` : ''}`]);
  }
  if ((S(me, 'largestKillingSpree') ?? 0) >= 3) out.push(['accent', `SPREE ${S(me, 'largestKillingSpree')}`]);
  if (S(me, 'deaths') === 0) out.push(['gold', 'DEATHLESS']);
  if ((S(me, 'turretKills') ?? 0) > 0) out.push(['plain', `TURRETS ${S(me, 'turretKills')}`]);
  if ((S(me, 'longestTimeSpentLiving') ?? 0) > 0) out.push(['plain', `LONGEST LIFE ${clock(S(me, 'longestTimeSpentLiving')!)}`]);
  if ((S(me, 'visionWardsBoughtInGame') ?? 0) > 0) out.push(['plain', `CONTROL WARDS ${S(me, 'visionWardsBoughtInGame')}`]);
  return out;
}
