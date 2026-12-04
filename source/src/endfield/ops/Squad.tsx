import { useEffect, useState } from 'preact/hooks';
import type { Lcu } from '../../lcu';
import { queueLabel } from '../../screens/modes/queues';
import { getJson, type Game } from '../../screens/profile/data';
import { champIcon, dec, profileIcon, two } from '../format';
import { opggSquad, squadLoad, type OpggSquad } from '../opgg';
import { ago, Scan } from '../profile/Dossier';
import { profilePrefs } from '../profile/prefs';
import type { DeckSummoner } from '../home/Deck';
import { alliesOf, friendMatcher, mergeSquad, pool, readSquadCache, soloRecord, SQUAD_GAMES, squadGame, squadOf, writeSquadCache, type Friendish, type SquadGame, type SquadMate } from './opsData';

const STATUS: Record<string, string> = { chat: 'ONLINE', away: 'AWAY', dnd: 'IN GAME', mobile: 'MOBILE', offline: 'OFFLINE' };
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const BEST_MIN_GAMES = 5;

export async function lookupPuuid(name: string, tag: string): Promise<string | null> {
  if (!name || !tag) return null;
  const r = await getJson<{ puuid?: string }>(`/lol-summoner/v1/alias/lookup?gameName=${encodeURIComponent(name)}&tagLine=${encodeURIComponent(tag)}`);
  return r?.puuid || null;
}

const since = (ms: number) => {
  const d = new Date(ms);
  return `${two(d.getDate())} ${MONTHS[d.getMonth()]}`;
};

interface ClientScan {
  state: 'waiting' | 'scanning' | 'done' | 'failed';
  done: number;
  total: number;
  missed: number;
}

export interface SourceLine {
  name: string;
  state: 'loading' | 'done' | 'warn' | 'off';
  fill: number;
  text: string;
}

export function clientLine(c: ClientScan, read: number): SourceLine {
  if (c.state === 'waiting') return { name: 'CLIENT', state: 'loading', fill: 0, text: 'WAITING FOR YOUR ACCOUNT' };
  if (c.state === 'scanning') return { name: 'CLIENT', state: 'loading', fill: c.total ? c.done / c.total : 0, text: c.total ? `READING ${c.done}/${c.total} GAMES` : 'READING MATCH HISTORY' };
  if (c.state === 'failed') return { name: 'CLIENT', state: 'warn', fill: 1, text: 'MATCH HISTORY UNAVAILABLE' };
  if (!c.total) return { name: 'CLIENT', state: 'warn', fill: 1, text: 'NO GAMES IN THE CLIENT' };
  return { name: 'CLIENT', state: c.missed ? 'warn' : 'done', fill: 1, text: `LAST ${read} GAMES${c.missed ? ` · ${c.missed} COULD NOT BE READ` : ''}` };
}

export function opggLine(on: boolean, data: OpggSquad | null | undefined, load: { found: boolean; page: number; pages: number; games: number } | null, at: number): SourceLine {
  if (!on) return { name: 'OP.GG', state: 'off', fill: 0, text: 'OFF · TURN IT ON IN PROFILE' };
  if (data === undefined) {
    if (!load?.found) return { name: 'OP.GG', state: 'loading', fill: 0, text: 'FINDING YOUR OP.GG PROFILE' };
    return { name: 'OP.GG', state: 'loading', fill: load.pages ? load.page / load.pages : 0, text: `PAGE ${load.page}/${load.pages} · ${load.games} GAMES` };
  }
  if (!data) return { name: 'OP.GG', state: 'warn', fill: 1, text: 'NO DATA · PROFILE NOT FOUND OR OP.GG UNREACHABLE' };
  const oldest = data.games.length ? Math.min(...data.games.map((g) => g.at)) : null;
  const head = `${data.games.length} GAMES${oldest ? ` SINCE ${since(oldest)}` : ''}${data.updated ? ` · UPDATED ${ago(data.updated, at)}` : ''}`;
  if (data.end === 'cut') return { name: 'OP.GG', state: 'warn', fill: 1, text: `${head} · PAGE ${data.pages + 1} FAILED, OLDER GAMES MISSING` };
  return { name: 'OP.GG', state: 'done', fill: 1, text: `${head} · ${data.end === 'all' ? 'ALL OF THEM' : `LIMIT OF ${data.pages} PAGES · OLDER GAMES NOT LOADED`}` };
}

export function Sources({ lines }: { lines: SourceLine[] }) {
  const loading = lines.some((l) => l.state === 'loading');
  return (
    <section class="ef-ops-sources" aria-live="polite" data-loading={loading ? 'true' : undefined}>
      {lines.map((l) => (
        <div key={l.name} class="ef-ops-src" data-state={l.state}>
          <b>{l.name}</b>
          <span class="ef-deck-bar" aria-hidden="true">
            <i style={{ width: `${Math.round(Math.min(1, Math.max(0, l.fill)) * 100)}%` }} />
          </span>
          <small>{l.text}</small>
        </div>
      ))}
      <p class="ef-ops-src-note">{loading ? 'MORE DATA LOADING · THE NUMBERS BELOW WILL UPDATE' : 'ALL SOURCES LOADED'}</p>
    </section>
  );
}

export function Squad({ lcu, onProfile, now = Date.now }: { lcu: Lcu; onProfile?: (puuid: string | null) => void; now?: () => number }) {
  const me = lcu.currentSummoner.value.data as DeckSummoner | null | undefined;
  const puuid = me?.puuid;
  const useOpgg = profilePrefs().opgg;
  const [local, setLocal] = useState<SquadGame[] | null>(null);
  const [opgg, setOpgg] = useState<OpggSquad | null | undefined>(useOpgg ? undefined : null);
  const [scan, setScan] = useState<ClientScan>({ state: 'waiting', done: 0, total: 0, missed: 0 });

  useEffect(() => {
    if (!puuid) return;
    let live = true;
    setScan({ state: 'scanning', done: 0, total: 0, missed: 0 });
    void (async () => {
      const list = await getJson<{ games?: { games?: Game[] } }>(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=${SQUAD_GAMES - 1}`);
      if (!list) {
        if (live) {
          setScan({ state: 'failed', done: 0, total: 0, missed: 0 });
          setLocal([]);
        }
        return;
      }
      const ids = (list.games?.games ?? []).map((g) => g.gameId).slice(0, SQUAD_GAMES);
      const cache = new Map(readSquadCache().map((g) => [g.id, g]));
      const missing = ids.filter((id) => !cache.has(id));
      let done = ids.length - missing.length;
      if (live) setScan({ state: 'scanning', done, total: ids.length, missed: 0 });
      const fresh = await pool(missing, 4, async (id) => {
        const detail = await getJson<Game>(`/lol-match-history/v1/games/${id}`);
        done++;
        if (live) setScan({ state: 'scanning', done, total: ids.length, missed: 0 });
        return squadGame(detail, puuid);
      });
      const kept = writeSquadCache([...cache.values(), ...fresh.filter((g): g is SquadGame => !!g)]);
      const byId = new Map(kept.map((g) => [g.id, g]));
      const games = ids.map((id) => byId.get(id)).filter((g): g is SquadGame => !!g);
      if (live) {
        setScan({ state: 'done', done: ids.length, total: ids.length, missed: ids.length - games.length });
        setLocal(games);
      }
    })();
    if (useOpgg) void opggSquad(puuid).then((s) => live && setOpgg(s));
    return () => void (live = false);
  }, [puuid]);

  const at = now();
  const load = squadLoad.value;
  const lines = [clientLine(scan, local?.length ?? 0), opggLine(useOpgg, opgg, load && load.puuid === puuid ? load : null, at)];
  const loading = lines.some((l) => l.state === 'loading');
  if (!local) {
    return (
      <div class="ef-ops-squad">
        <Sources lines={lines} />
        <Scan label="BUILDING YOUR SQUAD" />
      </div>
    );
  }
  const games = mergeSquad(opgg?.games, local);
  const friends = (lcu.friends.value.data ?? []) as Friendish[];
  const mates = squadOf(games, friends);
  const allies = puuid ? alliesOf(games, friends, puuid) : [];
  const counted = games.filter((g) => !g.remake);
  const isFriend = friendMatcher(friends);
  const together = counted.filter((g) => g.mates.some((m) => isFriend(m)));
  const withWins = together.filter((g) => g.win).length;
  const solo = soloRecord(games, friends);
  const best = mates.filter((m) => m.games >= BEST_MIN_GAMES).sort((a, b) => b.rate - a.rate || b.games - a.games)[0];
  const oldest = counted.length ? Math.min(...counted.map((g) => g.at)) : null;
  const queueName = (id: number | null) => {
    const q = id === null ? undefined : lcu.queues.value.data?.find((x) => x.id === id);
    return q ? queueLabel(q) : '';
  };
  const range = counted.length ? `${counted.length} GAMES${oldest ? ` SINCE ${since(oldest)}` : ''}` : '';

  const openProfile = async (m: SquadMate) => {
    const puuid = m.lcuPuuid ?? (await lookupPuuid(m.name, m.tag));
    if (puuid) onProfile?.(puuid);
    else window.Toast?.error(`${m.name}#${m.tag} was not found`);
  };

  const row = (m: SquadMate, friend: boolean) => (
    <li key={m.key} class="ef-deck-card" data-friend={friend ? 'true' : undefined}>
      <span class="ef-ops-avatar">
        {m.icon !== null ? <img src={profileIcon(m.icon)} alt="" /> : <b aria-hidden="true">{(m.name || '?').charAt(0).toUpperCase()}</b>}
        {friend ? <i data-status={m.availability} title={STATUS[m.availability] ?? m.availability.toUpperCase()} /> : null}
      </span>
      <span class="ef-ops-name">
        <b>{m.name || 'Unknown'}</b>
        <small>{m.tag ? `#${m.tag}` : ''}</small>
      </span>
      <span class="ef-ops-mate-stats">
        <b>{`${m.games} ${m.games === 1 ? 'GAME' : 'GAMES'}`}</b>
        <small>{`${m.wins}W ${m.games - m.wins}L · LAST ${ago(m.last, at)}`}</small>
      </span>
      <span class="ef-ops-rate" data-good={m.rate >= 50 ? 'true' : 'false'}>
        <b>{`${m.rate}%`}</b>
        <span class="ef-deck-bar" aria-hidden="true">
          <i style={{ width: `${m.rate}%` }} />
        </span>
      </span>
      <span class="ef-ops-mate-stats">
        <b>{`KDA ${dec(m.kda, 2)}`}</b>
        <small>{queueName(m.queue)}</small>
      </span>
      <span class="ef-ops-champs" aria-label="Their champions with you">
        {m.champs.map((c) => (
          <img key={c} src={champIcon(c)} alt="" />
        ))}
      </span>
      {onProfile && (m.lcuPuuid || (m.name && m.tag)) ? (
        <button type="button" class="ef-deck-link" onClick={() => void openProfile(m)}>
          PROFILE ›
        </button>
      ) : null}
    </li>
  );

  return (
    <div class="ef-ops-squad" data-loading={loading ? 'true' : undefined}>
      <Sources lines={lines} />
      {!counted.length ? (
        loading ? <Scan label="WAITING FOR OP.GG" /> : <p class="ef-deck-empty">NO GAMES FOUND IN THE CLIENT OR ON OP.GG</p>
      ) : (
        <>
          <p class="ef-ops-range">
            <small>SQUAD FROM</small>
            <span>{range}</span>
          </p>
          <section class="ef-deck-card ef-ops-summary">
            <dl class="ef-deck-stats">
              <div>
                <dt>GAMES</dt>
                <dd>{counted.length}</dd>
              </div>
              <div>
                <dt>WITH FRIENDS</dt>
                <dd>{together.length ? `${together.length} · ${Math.round((withWins / together.length) * 100)}%` : '—'}</dd>
              </div>
              <div>
                <dt>WITHOUT</dt>
                <dd>{solo.games ? `${solo.games} · ${solo.rate}%` : '—'}</dd>
              </div>
              <div>
                <dt>{`BEST DUO · ${BEST_MIN_GAMES}+ GAMES`}</dt>
                <dd>{best ? `${best.name} · ${best.rate}%` : '—'}</dd>
              </div>
            </dl>
          </section>
          <p class="ef-deck-head">
            <span>{`FRIENDS  //  ${mates.length}`}</span>
          </p>
          {mates.length ? <ol class="ef-ops-mates">{mates.map((m) => row(m, true))}</ol> : <p class="ef-deck-empty">{`NO GAMES WITH FRIENDS IN THESE ${counted.length}`}</p>}
          {allies.length ? (
            <>
              <p class="ef-deck-head">
                <span>{`OTHER ALLIES  //  ${allies.length}  ·  3+ GAMES TOGETHER`}</span>
              </p>
              <ol class="ef-ops-mates">{allies.map((m) => row(m, false))}</ol>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
