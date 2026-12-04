import { big, clock, dec, int, isNum, pct } from '../format';
import { avg, rank, S, type Player } from './model';
import { convertedBy, enemyOf, fightResult, MAP_SIZE, share, type Fight, type Macro, type ObjKind, type Objective, type Pt } from './macro';

const KIND_LABEL: Record<ObjKind, string> = { DRAGON: 'DRAGONS', ELDER: 'ELDER', GRUBS: 'VOIDGRUBS', HERALD: 'HERALD', BARON: 'BARON', ATAKHAN: 'ATAKHAN', TOWER: 'TOWERS', INHIBITOR: 'INHIBITORS' };
const KIND_SHORT: Record<ObjKind, string> = { DRAGON: 'DRAGON', ELDER: 'ELDER', GRUBS: 'GRUBS', HERALD: 'HERALD', BARON: 'BARON', ATAKHAN: 'ATAKHAN', TOWER: 'TOWER', INHIBITOR: 'INHIB' };
const ORDER: ObjKind[] = ['DRAGON', 'ELDER', 'GRUBS', 'HERALD', 'BARON', 'ATAKHAN', 'TOWER', 'INHIBITOR'];

const sides = (team: number) => ({ '--ef-ally': `var(--ef-pg-${team === 100 ? 'blue' : 'red'})`, '--ef-foe': `var(--ef-pg-${team === 100 ? 'red' : 'blue'})` });
const sec = (ms: number) => clock(Math.max(0, Math.round(ms / 1000)));
const weight = (o: Objective) => (o.kind === 'GRUBS' ? o.count : 1);

function Rank({ r, of }: { r: number | null; of: number }) {
  return r ? (
    <em class="ef-pgr-rank" data-rank={r <= 3 ? String(r) : 'n'}>
      {`#${r}`}
      <small>{`/${of}`}</small>
    </em>
  ) : null;
}

export function ObjectivesPanel({ macro }: { macro: Macro }) {
  const { objectives, involved, team, duration } = macro;
  const ours = objectives.filter((o) => o.team === team);
  const how = [...involved.values()];
  const direct = how.filter((v) => v === 'direct').length;
  const viaFight = how.filter((v) => v === 'fight').length;
  const near = how.filter((v) => v === 'near').length;
  const ways = [direct ? `${direct} on the kill` : '', viaFight ? `${viaFight} through the fight that won it` : '', near ? `${near} around it (flank, vision, cover)` : ''].filter(Boolean).join(', ');
  const part = share(involved.size, ours.length);
  const shares = macro.players.map((p) => share(p.involved, p.teamObjectives));
  const mine = macro.players.find((p) => p.pid === macro.me.pid);
  const myShare = mine ? share(mine.involved, mine.teamObjectives) : undefined;
  const r = isNum(myShare) ? 1 + shares.filter((s) => isNum(s) && s > myShare).length : null;
  const kinds = ORDER.filter((k) => objectives.some((o) => o.kind === k));
  const count = (list: Objective[]) => list.reduce((t, o) => t + weight(o), 0);
  return (
    <section class="ef-pgr-panel" data-kind="objectives" style={sides(team)}>
      <h4>
        OBJECTIVE CONTROL <small>YOUR PART</small>
      </h4>
      <div class="ef-pgr-big">
        <b>
          {involved.size}
          <i>{`/${ours.length}`}</i>
        </b>
        <span>
          <Rank r={r} of={macro.players.length} />
          <small>{isNum(part) ? `${pct(part)} OF YOUR TEAM'S` : 'NO OBJECTIVES'}</small>
        </span>
      </div>
      <p class="ef-pgr-say">
        {ours.length ? (
          <>
            You were part of <b>{involved.size}</b> of your team's <b>{ours.length}</b> objectives{ways ? `: ${ways}` : ''}.
          </>
        ) : (
          'Your team took no objectives.'
        )}
      </p>
      <ul class="ef-pgr-objs">
        {kinds.map((k) => {
          const a = objectives.filter((o) => o.kind === k && o.team === team);
          const b = objectives.filter((o) => o.kind === k && o.team !== team);
          const you = a.filter((o) => involved.has(o));
          return (
            <li key={k}>
              <span>{KIND_LABEL[k]}</span>
              <b data-lead={count(a) > count(b) ? 'me' : count(b) > count(a) ? 'opp' : 'even'}>{`${count(a)} – ${count(b)}`}</b>
              <small>{a.length ? `YOU ${you.length}/${a.length}` : ''}</small>
            </li>
          );
        })}
      </ul>
      <div class="ef-pgr-when" aria-label="Objectives over time">
        {objectives.map((o, i) => (
          <i
            key={i}
            data-team={String(o.team)}
            data-me={involved.has(o) ? '' : undefined}
            data-kind={o.kind}
            style={{ left: `${Math.min(100, (o.t / Math.max(1, duration)) * 100).toFixed(2)}%` }}
            title={`${sec(o.t)} ${KIND_SHORT[o.kind]}${o.count > 1 ? ` ×${o.count}` : ''} · ${o.team === team ? (involved.has(o) ? 'your team, with you' : 'your team') : 'enemy'}`}
          />
        ))}
      </div>
      <ul class="ef-pgr-legend" data-kind="dots">
        <li data-dot="me">WITH YOU</li>
        <li data-dot={String(team)}>YOUR TEAM</li>
        <li data-dot={String(enemyOf(team))}>ENEMY</li>
      </ul>
    </section>
  );
}

function fightPart(f: Fight, pid: number): string {
  if (!f.pids.has(pid)) return 'ABSENT';
  const k = f.kills.filter((x) => x.killer === pid).length;
  const a = f.kills.filter((x) => x.assists.includes(pid)).length;
  const d = f.kills.filter((x) => x.victim === pid).length;
  return [k ? `${k}K` : '', a ? `${a}A` : '', d ? 'DIED' : ''].filter(Boolean).join(' ') || 'PRESENT';
}

function conversion(list: Objective[], f: Fight): string {
  const by = new Map<ObjKind, number>();
  for (const o of list) by.set(o.kind, (by.get(o.kind) ?? 0) + weight(o));
  const first = list[0];
  return `${[...by.entries()].map(([k, n]) => `${KIND_SHORT[k]}${n > 1 ? ` ×${n}` : ''}`).join(' · ')}${first ? ` +${sec(Math.max(0, first.t - f.end))}` : ''}`;
}

export function FightsPanel({ macro }: { macro: Macro }) {
  const { fights, joined, team } = macro;
  const pid = macro.me.pid!;
  const won = joined.filter((f) => fightResult(f, team) === 'WON');
  const converted = joined.filter((f) => convertedBy(f, team).length);
  const thrown = joined.filter((f) => convertedBy(f, enemyOf(team)).length && fightResult(f, team) === 'LOST');
  const rows = fights.slice(-8);
  return (
    <section class="ef-pgr-panel" data-kind="fights" style={sides(team)}>
      <h4>
        TEAMFIGHTS <small>3+ DEATHS · 1:30 TO CONVERT</small>
      </h4>
      <div class="ef-pgr-big">
        <b>
          {converted.length}
          <i>{`/${joined.length}`}</i>
        </b>
        <span>
          <small>CONVERTED INTO OBJECTIVES</small>
          <small>{`${fights.length} FIGHTS · YOU IN ${joined.length} · WON ${won.length}${thrown.length ? ` · ${thrown.length} GAVE OBJECTIVES` : ''}`}</small>
        </span>
      </div>
      <p class="ef-pgr-say">
        {joined.length ? (
          <>
            Your team turned <b>{converted.length}</b> of the <b>{joined.length}</b> fights you joined into an objective within 1:30 of the last death.
          </>
        ) : fights.length ? (
          'You were not in any of the teamfights.'
        ) : (
          'No teamfights of 3 or more deaths this game.'
        )}
      </p>
      {rows.length ? (
        <ol class="ef-pgr-fights">
          {rows.map((f) => {
            const result = fightResult(f, team);
            const ours = convertedBy(f, team);
            const theirs = convertedBy(f, enemyOf(team));
            return (
              <li key={f.start} data-result={result.toLowerCase()} data-in={f.pids.has(pid) ? '' : undefined}>
                <time>{sec(f.start)}</time>
                <b>{`${f.deaths[enemyOf(team)] ?? 0}–${f.deaths[team] ?? 0}`}</b>
                <span class="ef-pgr-fight-res">{result}</span>
                <span class="ef-pgr-fight-me">{fightPart(f, pid)}</span>
                <span class="ef-pgr-fight-obj" data-side={ours.length ? 'ally' : theirs.length ? 'enemy' : undefined}>
                  {ours.length ? `→ ${conversion(ours, f)}` : theirs.length ? `ENEMY ${conversion(theirs, f)}` : '—'}
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}
      <p class="ef-pgr-note">Score is kills for your team – kills for theirs. A fight ends at its last death.</p>
    </section>
  );
}

const project = (p: Pt, size: number) => ({ x: (p.x / MAP_SIZE) * size, y: size - (p.y / MAP_SIZE) * size });

function MiniMap({ macro }: { macro: Macro }) {
  const size = 150;
  const lane = (d: string) => <path d={d} class="ef-pgr-lane" />;
  return (
    <svg class="ef-pgr-map" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Your position every minute">
      <rect x="0" y="0" width={size} height={size} class="ef-pgr-ground" />
      <path d={`M${size * 0.04} ${size * 0.04} L${size * 0.96} ${size * 0.96}`} class="ef-pgr-river" />
      {lane(`M${size * 0.07} ${size * 0.93} L${size * 0.07} ${size * 0.07} L${size * 0.93} ${size * 0.07}`)}
      {lane(`M${size * 0.07} ${size * 0.93} L${size * 0.93} ${size * 0.93} L${size * 0.93} ${size * 0.07}`)}
      {lane(`M${size * 0.1} ${size * 0.9} L${size * 0.9} ${size * 0.1}`)}
      <rect x="0" y={size * 0.75} width={size * 0.25} height={size * 0.25} class="ef-pgr-base" data-team="100" />
      <rect x={size * 0.75} y="0" width={size * 0.25} height={size * 0.25} class="ef-pgr-base" data-team="200" />
      {macro.path.map((s, i) => {
        const p = project(s.at, size);
        return <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="2.4" class="ef-pgr-step" data-early={s.t <= 15 * 60_000 ? '' : undefined} />;
      })}
      {macro.myKills.filter((k) => k.at).map((k, i) => {
        const p = project(k.at!, size);
        return <rect key={`k${i}`} x={(p.x - 2.6).toFixed(1)} y={(p.y - 2.6).toFixed(1)} width="5.2" height="5.2" class="ef-pgr-kill" transform={`rotate(45 ${p.x.toFixed(1)} ${p.y.toFixed(1)})`} />;
      })}
      {macro.myDeaths.filter((k) => k.at).map((k, i) => {
        const p = project(k.at!, size);
        return <path key={`d${i}`} d={`M${p.x - 3} ${p.y - 3} L${p.x + 3} ${p.y + 3} M${p.x + 3} ${p.y - 3} L${p.x - 3} ${p.y + 3}`} class="ef-pgr-death" />;
      })}
    </svg>
  );
}

export function MapPanel({ macro, all }: { macro: Macro; all: Player[] }) {
  const me = macro.me;
  const mine = macro.players.find((p) => p.pid === me.pid)!;
  const allies = macro.players.filter((p) => p.team === macro.team);
  const enemies = macro.players.filter((p) => p.team !== macro.team);
  const ej = (p: (typeof macro.players)[number]) => share(p.pre15.enemyJungle, p.pre15.samples);
  const fwd = (p: (typeof macro.players)[number]) => share(p.late.enemySide, p.late.samples);
  const myEj = ej(mine);
  const ejRank = isNum(myEj) ? 1 + macro.players.filter((p) => isNum(ej(p)) && ej(p)! > myEj).length : null;
  const mean = (list: typeof macro.players, f: (p: (typeof macro.players)[number]) => number | undefined) => {
    const vs = list.map(f).filter(isNum);
    return vs.length ? vs.reduce((t, v) => t + v, 0) / vs.length : undefined;
  };
  const deathsForward = macro.myDeaths.filter((k) => k.at && k.at.x + k.at.y > MAP_SIZE - 100 === (macro.team === 100)).length;
  const support = me.pos === 'UTILITY';
  const roam = share(mine.pre15.awayFromBot, mine.pre15.samples);
  const enemyCs = S(me, 'neutralMinionsKilledEnemyJungle');
  const rows: Array<[string, string, string | null]> = [
    ['ENEMY JUNGLE · PRE-15', isNum(myEj) ? pct(myEj) : '—', `${mine.pre15.enemyJungle} OF ${mine.pre15.samples} MIN · TEAM ${pct(mean(allies, ej))}`],
    ['FORWARD · ENEMY HALF', isNum(fwd(mine)) ? pct(fwd(mine)) : '—', `TEAM ${pct(mean(allies, fwd))} · ENEMY ${pct(mean(enemies, fwd))}`],
    ['DEATHS IN ENEMY HALF', `${deathsForward}/${macro.myDeaths.length}`, null],
  ];
  if (support || me.pos === 'MIDDLE') rows.push(['ROAMS · PRE-15', isNum(roam) ? pct(roam) : '—', `${mine.pre15.awayFromBot} MIN ${support ? 'AWAY FROM BOT' : 'OFF LANE'} · ${macro.preKills.outsideBot} TAKEDOWNS`]);
  if (me.pos === 'JUNGLE' || (isNum(enemyCs) && enemyCs > 0)) rows.push(['ENEMY JUNGLE CS', isNum(enemyCs) ? int.format(enemyCs) : '—', `TAKEDOWNS THERE PRE-15 ${macro.preKills.kills + macro.preKills.assists} · DEATHS ${macro.preKills.deaths}`]);
  void all;
  return (
    <section class="ef-pgr-panel" data-kind="map">
      <h4>
        MAP CONTROL <small>YOUR POSITION EVERY MINUTE</small>
      </h4>
      <div class="ef-pgr-mapbox">
        <MiniMap macro={macro} />
        <dl class="ef-pgr-list">
          {rows.map(([k, v, note]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                {v}
                {k === 'ENEMY JUNGLE · PRE-15' ? <Rank r={ejRank} of={macro.players.length} /> : null}
              </dd>
              {note ? <dd class="ef-pgr-sub">{note}</dd> : null}
            </div>
          ))}
        </dl>
      </div>
      <ul class="ef-pgr-legend" data-kind="map">
        <li data-m="early">PRE-15</li>
        <li data-m="late">AFTER 15</li>
        <li data-m="kill">KILL</li>
        <li data-m="death">DEATH</li>
      </ul>
    </section>
  );
}

export function SupportPanel({ me, all }: { me: Player; all: Player[] }) {
  const team = all.filter((p) => p.squad === me.squad);
  const vision = S(me, 'visionScore');
  const teamKills = team.reduce((t, p) => t + (S(p, 'kills') ?? 0), 0);
  const assistShare = share(S(me, 'assists') ?? 0, teamKills);
  const even = 1 / Math.max(1, team.length);
  const bar = (label: string, v: number | undefined) =>
    isNum(v) ? (
      <div class="ef-pgr-bar" key={label}>
        <span>{label}</span>
        <div class="ef-pgr-track" style={{ '--even': `${(even * 100).toFixed(2)}%` }}>
          <i data-t="share" style={{ width: `${Math.min(100, v * 100).toFixed(2)}%` }} />
        </div>
        <b>{pct(v, 0)}</b>
      </div>
    ) : null;
  const allyHeal = S(me, 'totalHealsOnTeammates') ?? 0;
  const allyShield = S(me, 'totalDamageShieldedOnTeammates') ?? 0;
  const mini: Array<[string, number | undefined, (v: number) => string]> = (
    [
      ['WARDS PLACED', S(me, 'wardsPlaced'), (v: number) => int.format(v)],
      ['WARDS CLEARED', S(me, 'wardsKilled'), (v: number) => int.format(v)],
      ['CONTROL WARDS', S(me, 'visionWardsBoughtInGame'), (v: number) => int.format(v)],
      ['CC TIME', S(me, 'timeCCingOthers'), (v: number) => `${int.format(v)}s`],
      ['ALLY HEAL', allyHeal > 0 ? allyHeal : undefined, big],
      ['ALLY SHIELD', allyShield > 0 ? allyShield : undefined, big],
      ['MITIGATED', S(me, 'damageSelfMitigated'), big],
    ] as Array<[string, number | undefined, (v: number) => string]>
  ).filter(([, v]) => isNum(v));
  return (
    <section class="ef-pgr-panel" data-kind="support">
      <h4>
        SUPPORT <small>VISION · UTILITY · PRESENCE</small>
      </h4>
      <div class="ef-pgr-big">
        <b>{isNum(me.m.vspm) ? dec(me.m.vspm, 2) : '—'}</b>
        <span>
          <Rank r={rank(all, (p) => p.m.vspm, me)} of={all.length} />
          <small>{`VISION / MIN · LOBBY AVG ${dec(avg(all, (p) => p.m.vspm), 2)}`}</small>
        </span>
      </div>
      <p class="ef-pgr-say">
        {isNum(vision) && isNum(me.m.visionShare) ? (
          <>
            Vision score <b>{int.format(vision)}</b>: <b>{pct(me.m.visionShare)}</b> of your team's, with a hand in <b>{pct(me.m.kp ?? 0)}</b> of its kills.
          </>
        ) : null}
      </p>
      <div class="ef-pgr-bars" data-kind="share">
        {bar('VISION SHARE', me.m.visionShare)}
        {bar('KILL PART.', me.m.kp)}
        {bar('ASSIST SHARE', assistShare)}
        {bar('DEATH SHARE', me.m.deathShare)}
      </div>
      <p class="ef-pgr-note">{`Share of your team's total · tick = even split (${pct(even)}).`}</p>
      <dl class="ef-pgr-mini">
        {mini.slice(0, 6).map(([k, v, f]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{f(v!)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
