import { dec, int } from '../format';
import type { Contrast } from './soloqData';

export const rate = (wins: number, games: number) => (games ? Math.round((wins / games) * 100) : 0);

export function Rows({
  rows,
}: {
  rows: Array<{
    key: string;
    label: string;
    games: number;
    wins: number;
    extra?: string;
  }>;
}) {
  return (
    <ul class="ef-sq-rows">
      {rows.map((r) => {
        const wr = rate(r.wins, r.games);
        return (
          <li key={r.key} data-good={wr >= 50 ? 'true' : 'false'}>
            <span>{r.label}</span>
            <small>{`${r.wins}W ${r.games - r.wins}L${r.extra ? ` · ${r.extra}` : ''}`}</small>
            <i style={{ '--w': `${wr}%` }} />
            <b>{`${wr}%`}</b>
          </li>
        );
      })}
    </ul>
  );
}

export function VsList({ rows }: { rows: Contrast[] }) {
  return (
    <>
      <p class="ef-sq-legend">
        <span data-side="win">IN WINS</span>
        <span data-side="loss">IN LOSSES</span>
      </p>
      <ul class="ef-sq-vs">
        {rows.map((r) => {
          const total = r.win + r.loss;
          const share = total > 0 ? r.win / total : 0.5;
          const fmt = (v: number) => (r.digits ? dec(v, r.digits) : int.format(Math.round(v)));
          const same = Math.abs(r.win - r.loss) < 1e-9;
          return (
            <li key={r.label} data-better={same ? 'even' : (r.lowerIsBetter ? r.win < r.loss : r.win > r.loss) ? 'win' : 'loss'}>
              <b>{fmt(r.win)}</b>
              <span class="ef-sq-tug" style={{ '--a': `${(share * 100).toFixed(2)}%` }}>
                <i />
              </span>
              <b>{fmt(r.loss)}</b>
              <small>{r.lowerIsBetter ? `${r.label} · LESS = BETTER` : r.label}</small>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function Cells({ cells, cols }: { cells: Array<[string, string, string?]>; cols?: 3 }) {
  return (
    <dl class="ef-sq-grid" data-cols={cols ? String(cols) : undefined}>
      {cells.map(([k, v, title]) => (
        <div key={k} title={title}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Bars({ rows, digits = 1 }: { rows: Array<{ label: string; value: number; note?: string }>; digits?: number }) {
  const top = Math.max(1e-9, ...rows.map((r) => r.value));
  return (
    <ul class="ef-sq-bars">
      {rows.map((r) => (
        <li key={r.label}>
          <span>{r.label}</span>
          <i style={{ '--w': `${((r.value / top) * 100).toFixed(1)}%` }} />
          <b>{digits ? dec(r.value, digits) : int.format(Math.round(r.value))}</b>
          {r.note ? <small>{r.note}</small> : null}
        </li>
      ))}
    </ul>
  );
}
