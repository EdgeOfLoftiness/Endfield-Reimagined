import { useEffect, useState } from 'preact/hooks';
import { big, clock, int, pct } from './format';
import { KIND_BASE, KIND_LABEL, runeInfos, type KindTotal, type RuneInfo, type RunePart, type RuneYield } from './runes';

export function useRuneInfo(): Map<number, RuneInfo> | null | undefined {
  const [info, setInfo] = useState<Map<number, RuneInfo> | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    void runeInfos().then((m) => live && setInfo(m.size ? m : null));
    return () => void (live = false);
  }, []);
  return info;
}

export const yieldValue = (kind: string, v: number) => (kind === 'mana' || kind === 'gold' ? int.format(Math.round(v)) : big(v));

export const partValue = (p: RunePart) => (p.kind === 'time' && p.unit === 's' ? clock(p.value) : p.unit === '%' ? `${Math.round(p.value)}%` : yieldValue(p.kind, p.value));

export function YieldList({ totals, per = 1, unit }: { totals: KindTotal[]; per?: number; unit?: string }) {
  return (
    <ul class="ef-ry-yield">
      {totals.map((t) => (
        <li key={t.kind} data-kind={t.kind}>
          <span>{KIND_LABEL[t.kind]}</span>
          <b>{`${yieldValue(t.kind, t.value / per)}${unit ? ` ${unit}` : ''}`}</b>
          <small>{t.share !== null ? `${pct(t.share, t.share < 0.1 ? 1 : 0)} ${KIND_BASE[t.kind].of}` : KIND_BASE[t.kind].of}</small>
          {t.share !== null ? <i style={{ '--w': `${Math.min(100, t.share * 100).toFixed(1)}%` }} /> : null}
        </li>
      ))}
    </ul>
  );
}

export function RuneCards({ yields }: { yields: RuneYield[] }) {
  return (
    <ul class="ef-ry-cards">
      {yields.map((y) => (
        <li key={y.slot} data-slot={String(y.slot)}>
          {y.icon ? <img src={y.icon} alt="" /> : <i />}
          <b>{y.name.toUpperCase()}</b>
          {y.parts.length ? (
            y.parts.map((p) => (
              <small key={p.label} data-kind={p.kind}>
                <em>{partValue(p)}</em>
                {p.label.toUpperCase()}
              </small>
            ))
          ) : (
            <small>NO TRACKED VALUE</small>
          )}
        </li>
      ))}
    </ul>
  );
}
