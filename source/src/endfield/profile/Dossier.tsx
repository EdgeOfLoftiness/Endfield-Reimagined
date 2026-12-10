import { champIcon, compact, dec, pct, two } from '../format';
import type { DossierData, FieldRecord, SeasonLeague, SeasonOperator } from './data';
import type { QueueFilter } from './prefs';

const TIER_SHORT: Record<string, string> = { IRON: 'I', BRONZE: 'B', SILVER: 'S', GOLD: 'G', PLATINUM: 'P', EMERALD: 'E', DIAMOND: 'D', MASTER: 'M', GRANDMASTER: 'GM', CHALLENGER: 'C' };
const APEX = new Set(['MASTER', 'GRANDMASTER', 'CHALLENGER']);
const POS: Record<string, string> = { TOP: 'TOP', JUNGLE: 'JNG', MID: 'MID', ADC: 'ADC', SUPPORT: 'SUP' };

type Tiered = { tier: string | null; division: number | null };
const tierShort = (t: Tiered | null) => (t?.tier ? `${TIER_SHORT[t.tier] ?? t.tier}${APEX.has(t.tier) || !t.division ? '' : t.division}` : '—');
const tierLong = (t: Tiered | null) => (t?.tier ? `${t.tier}${APEX.has(t.tier) || !t.division ? '' : ` ${['', 'I', 'II', 'III', 'IV'][t.division] ?? t.division}`}` : 'UNRANKED');
const metaTier = (t: number | null) => (t === 0 ? 'OP' : typeof t === 'number' && Number.isFinite(t) ? `T${t}` : '');

export function ago(ms: number | null, now = Date.now()): string {
  if (!ms) return '';
  const min = Math.max(0, Math.round((now - ms) / 60000));
  return min < 60 ? `${min}M AGO` : min < 1440 ? `${Math.round(min / 60)}H AGO` : `${Math.round(min / 1440)}D AGO`;
}

export const rangeOf = (r: FieldRecord | null, queue: QueueFilter): string => (r ? `LAST ${r.games}${queue === 'all' ? '' : ` · ${queue.toUpperCase()}`}` : '');

export function Scan({ label }: { label: string }) {
  return (
    <p class="ef-dos-scan">
      {label}
      <i />
      <i />
      <i />
    </p>
  );
}

export const Empty = ({ label }: { label: string }) => <p class="ef-dos-empty">{label}</p>;

function Form({ record, range }: { record: FieldRecord; range: string }) {
  return (
    <div class="ef-dos-form" aria-label="Last games, oldest to newest" title={range}>
      {record.form.map((win, i) => (
        <i key={i} data-win={String(win)} />
      ))}
    </div>
  );
}

function Flex({ flex }: { flex: SeasonLeague }) {
  return (
    <p class="ef-dos-sub">
      <b>FLEX</b>
      {` ${flex.wins}W ${flex.losses}L · ${flex.rate}% · ${tierShort(flex)}`}
    </p>
  );
}

export function RecordPlate({ data, queue }: { data: DossierData; queue: QueueFilter }) {
  const r = data.record;
  const op = data.op;
  const range = rangeOf(r, queue);
  const form = r ? <Form record={r} range={range} /> : null;
  const solo = op?.solo?.games ? op.solo : null;
  if (op && solo) {
    const updated = op.updated ? ago(op.updated) : '';
    const stamp = `OP.GG${updated ? ` · ${updated}` : ''}`;
    const opggNote = `op.gg${updated ? ` · updated ${updated.toLowerCase()}` : ''}`;
    const source =
      solo.rank !== 'client'
        ? { text: stamp, note: opggNote }
        : solo.counts === 'client'
          ? { text: 'RIOT CLIENT', note: `Rank, LP and W/L: Riot client · past seasons: ${opggNote}` }
          : { text: `W/L ${stamp}`, note: `Rank and LP: Riot client · W/L and past seasons: ${opggNote}` };
    return (
      <>
        <h4>
          {`SEASON ${op.season ?? ''} `}
          <small title={source.note}>{source.text}</small>
        </h4>
        <div class="ef-dos-big">
          <b>
            {solo.rate}
            <i>%</i>
          </b>
          <span>{`SOLO / DUO${solo.hot ? ' · HOT STREAK' : ''}`}</span>
        </div>
        <dl class="ef-dos-stats">
          <div>
            <dt>W / L</dt>
            <dd>
              {solo.wins}
              <i>/</i>
              {solo.losses}
            </dd>
          </div>
          <div>
            <dt>GAMES</dt>
            <dd>{solo.games}</dd>
          </div>
          <div data-tier={solo.tier ?? ''}>
            <dt>{tierLong(solo)}</dt>
            <dd>
              {`${solo.lp ?? 0} `}
              <i>LP</i>
            </dd>
          </div>
        </dl>
        {op.flex?.games ? <Flex flex={op.flex} /> : null}
        {op.past.length ? (
          <p class="ef-dos-past">
            {op.past.map((p, i) => (
              <span key={i} data-tier={p.tier ?? ''}>
                <small>{p.label}</small>
                {tierShort(p)}
              </span>
            ))}
          </p>
        ) : null}
        {form}
      </>
    );
  }
  return (
    <>
      <h4>
        FIELD RECORD <small>{range}</small>
      </h4>
      {r ? (
        <>
          <div class="ef-dos-big">
            <b>
              {r.rate}
              <i>%</i>
            </b>
            <span>WIN RATE</span>
          </div>
          <dl class="ef-dos-stats">
            <div>
              <dt>W / L</dt>
              <dd>
                {r.wins}
                <i>/</i>
                {r.losses}
              </dd>
            </div>
            <div>
              <dt>KDA</dt>
              <dd>{dec(r.kda)}</dd>
            </div>
            <div>
              <dt>CS / MIN</dt>
              <dd>{dec(r.csMin)}</dd>
            </div>
          </dl>
          {form}
        </>
      ) : (
        <Empty label="NO FIELD DATA" />
      )}
    </>
  );
}

export function DossierPanels({ data, queue }: { data: DossierData; queue: QueueFilter }) {
  const range = rangeOf(data.record, queue);
  const meta = data.meta?.map;
  const season = data.op?.champs?.length ? data.op.champs : null;
  const rows = season ?? data.recent;
  return (
    <>
      <section class="ef-dos-panel" data-kind="record">
        <RecordPlate data={data} queue={queue} />
      </section>
      <section class="ef-dos-panel" data-kind="top">
        <h4>
          TOP OPERATORS <small>{data.meta?.patch ? `MASTERY · PATCH ${data.meta.patch}` : 'MASTERY'}</small>
        </h4>
        <div class="ef-dos-ops">
          {data.top.length ? (
            data.top.map((c, i) => {
              const m = meta?.get(c.id);
              return (
                <figure key={c.id} class="ef-dos-op">
                  <span class="ef-dos-op-art" style={{ backgroundImage: `url('${champIcon(c.id)}')` }}>
                    <em>{two(i + 1)}</em>
                  </span>
                  <figcaption>
                    <b>{c.name}</b>
                    <small>{`M${c.level} · ${compact.format(c.points)}`}</small>
                    {m ? (
                      <small class="ef-dos-meta">
                        <b data-tier={String(m.tier)}>{metaTier(m.tier)}</b>
                        {` ${(m.position && POS[m.position]) ?? ''} ${pct(m.rate, 1)}`}
                      </small>
                    ) : null}
                  </figcaption>
                </figure>
              );
            })
          ) : (
            <Empty label="NO MASTERY DATA" />
          )}
        </div>
      </section>
      <section class="ef-dos-panel" data-kind="recent">
        <h4>
          {season ? 'SEASON OPERATORS ' : 'RECENT OPERATORS '}
          <small>{season ? 'RANKED · OP.GG' : range}</small>
        </h4>
        <ul class="ef-dos-list">
          {rows.length ? (
            rows.map((c) => (
              <li key={c.id}>
                <img src={champIcon(c.id)} alt="" />
                <span class="ef-dos-name">
                  <b>{c.name}</b>
                  <small>{`${c.games}G · ${dec(c.kda)} KDA${season ? ` · ${dec((c as SeasonOperator).csMin)} CS` : ''}`}</small>
                </span>
                <span class="ef-dos-rate">
                  <b>{`${c.rate}%`}</b>
                  <i style={{ '--w': `${c.rate}%` }} />
                </span>
              </li>
            ))
          ) : (
            <Empty label="NO RECENT GAMES" />
          )}
        </ul>
      </section>
    </>
  );
}
