import { useEffect, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { request } from '../../lcu/request';
import { RoleIcon } from '../../ui/RoleIcon';
import { useEscape } from '../../ui/useEscape';
import { POSITIONS, positionKey, type Position } from './format';

export function choose(first: string, second: string, slot: 0 | 1, p: Position): [string, string] {
  const valid = (x: string) => (positionKey(x) ? x : 'UNSELECTED');
  if (slot === 0) return [p, p === 'FILL' ? 'UNSELECTED' : second === p ? valid(first) : valid(second)];
  return [first === p ? valid(second) : valid(first), p];
}

export const inDemand = (scarce: readonly string[], p: string) => p === 'FILL' || scarce.includes(p);

export function PositionIcons({ first, second, editable, scarce = [], force = false, primaryOnly = false }: { first: string; second: string; editable: boolean; scarce?: readonly string[]; force?: boolean; primaryOnly?: boolean }) {
  const [shown, setShown] = useState<[string, string] | null>(null);
  const [open, setOpen] = useState<0 | 1 | null>(null);
  useEffect(() => setShown(null), [first, second]);
  const [a, b] = shown ?? [first, second];
  const forced = force && scarce.length > 0;
  const slots: Array<[0 | 1, string]> = primaryOnly || a === 'FILL' || (forced && inDemand(scarce, a)) ? [[0, a]] : [[0, a], [1, b]];
  const pick = (slot: 0 | 1, p: Position) => {
    setOpen(null);
    const next = choose(a, b, slot, p);
    setShown(next);
    void request('PUT', '/lol-lobby/v2/lobby/members/localMember/position-preferences', { firstPreference: next[0], secondPreference: next[1] }).catch(() => setShown(null));
  };
  return (
    <span class="rlc-pos">
      {slots.map(([slot, p]) => {
        const label = `${t(slot === 0 ? 'lobbyPosPrimary' : 'lobbyPosSecondary')}: ${t(positionKey(p) ?? 'lobbyPosNone')}`;
        return editable ? (
          <button type="button" key={slot} class="rlc-pos-slot" data-scarce={p !== 'FILL' && scarce.includes(p) ? 'true' : undefined} aria-label={label} title={label} aria-expanded={open === slot} onClick={() => setOpen(open === slot ? null : slot)}>
            <RoleIcon role={p} />
          </button>
        ) : (
          <span key={slot} class="rlc-pos-slot" title={label} role="img" aria-label={label}>
            <RoleIcon role={p} />
          </span>
        );
      })}
      {open !== null ? (
        <Picker
          slot={open}
          current={open === 0 ? a : b}
          other={open === 0 ? b : a}
          scarce={scarce}
          only={open === 1 && forced && !inDemand(scarce, a) ? scarce : null}
          onPick={(p) => pick(open, p)}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </span>
  );
}

function Picker({ slot, current, other, scarce, only, onPick, onClose }: { slot: 0 | 1; current: string; other: string; scarce: readonly string[]; only: readonly string[] | null; onPick: (p: Position) => void; onClose: () => void }) {
  useEscape(onClose);
  const list = only ? POSITIONS.filter((p) => only.includes(p)) : POSITIONS;
  return (
    <>
      <div class="rlc-menu-backdrop" onClick={onClose} />
      <div class="rlc-pos-picker" role="dialog" aria-label={t(slot === 0 ? 'lobbyPosPrimary' : 'lobbyPosSecondary')}>
        {list.map((p) => {
          const hot = p !== 'FILL' && scarce.includes(p);
          const label = hot ? `${t(positionKey(p)!)} · ${t('posInDemand')}` : t(positionKey(p)!);
          return (
            <button type="button" key={p} class="rlc-pos-option" aria-pressed={p === current} data-other={p === other ? 'true' : undefined} data-scarce={hot ? 'true' : undefined} aria-label={label} title={label} onClick={() => onPick(p)}>
              <RoleIcon role={p} />
            </button>
          );
        })}
      </div>
    </>
  );
}
