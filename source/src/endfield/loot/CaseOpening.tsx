import { createPortal } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { useEscape } from '../../ui/useEscape';
import { ReelSound } from './reelSound';
import { LEAD, OPEN_MS, REVEAL_PAUSE_MS, besideOf, mystery, poolOf, prizeCell, rankOf, ranked, rareCell, reelAt, reelSpin, rng, spinEnd, stripOf, type Cell, type Decoy, type Prize, type Spin } from './spin';

export type Phase = 'open' | 'roll' | 'reveal';

export interface CaseProps {
  title: string;
  name?: string;
  chest?: string;
  prizes: Prize[];
  stake?: string[];
  decoys?: Decoy[];
  volume?: number;
  seed?: number;
  note?: string;
  onClose: () => void;
}

const FAST_UNTIL = 0.25;

interface Plan {
  order: Prize[];
  spin: Spin;
  strip: Cell[];
  at: number;
}

export function planOf(prizes: Prize[], decoys: Decoy[], seed: number): Plan {
  const random = rng(seed);
  const order = ranked(prizes);
  const pool = poolOf([...decoys, ...prizes.map((p) => ({ art: p.art ?? '', rank: p.rank }))], random);
  const top = order[0] ?? null;
  const spin = reelSpin(random);
  const strip = stripOf(mystery(top) ? rareCell() : prizeCell(top), spin, pool, random, besideOf(top, pool, random), top?.art);
  return { order, spin, strip, at: LEAD + spin.cells };
}

const rankAttr = (rank: number | undefined): string | undefined => (typeof rank === 'number' ? String(Math.max(-1, rank)) : undefined);

function CellView({ cell, won }: { cell: Cell; won?: boolean }) {
  return (
    <span class="ef-cs-cell" data-hot={cell.hot ? '' : undefined} data-won={won ? '' : undefined} data-rank={rankAttr(cell.rank)}>
      {cell.art ? <img src={cell.art} alt="" draggable={false} /> : <b>{cell.symbol}</b>}
    </span>
  );
}

export const PREVIEW_ICONS = [1, 22, 51, 81, 84, 99, 103, 157, 202, 222, 236, 412];
export const PREVIEW_CHEST = '/lol-game-data/assets/ASSETS/Loot/chest_generic.png';
const PREVIEW_RANKS = [2, 1, 0, -1, -1, -1];

export function previewPlay(seed: number, reroll: boolean, real: Decoy[] = []): Pick<CaseProps, 'prizes' | 'stake' | 'decoys' | 'chest'> {
  const random = rng(seed);
  const icon = (id: number) => `/lol-game-data/assets/v1/champion-icons/${id}.png`;
  const pick = () => PREVIEW_ICONS[Math.floor(random() * PREVIEW_ICONS.length)] ?? 1;
  const drawn = real[Math.floor(random() * real.length)];
  const prize = drawn && typeof drawn !== 'string' ? drawn : { art: icon(pick()), rank: PREVIEW_RANKS[Math.floor(random() * PREVIEW_RANKS.length)] ?? -1 };
  const shard = () => {
    const from = real[Math.floor(random() * real.length)];
    return from ? (typeof from === 'string' ? from : from.art) : icon(pick());
  };
  return {
    prizes: [{ name: t('csPreviewPrize'), art: prize.art, rank: prize.rank }],
    stake: reroll ? [shard(), shard(), shard()] : [],
    decoys: real.length ? real : PREVIEW_ICONS.map(icon),
    chest: reroll ? undefined : PREVIEW_CHEST,
  };
}

export function CaseOpening({ title, name, chest, prizes, stake = [], decoys = [], volume = 0, seed, note, onClose }: CaseProps) {
  const plan = useMemo(() => planOf(prizes, decoys, seed ?? Date.now()), []);
  const sound = useMemo(() => new ReelSound(volume), []);
  const [phase, setPhase] = useState<Phase>('open');
  const [stopped, setStopped] = useState(false);
  const belt = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const shown = phase === 'reveal';
  const top = plan.order[0] ?? null;
  const skip = () => {
    if (!shown) setPhase('reveal');
  };
  useEscape(() => (shown ? onClose() : skip()));
  useEffect(() => () => sound.close(), []);
  useEffect(() => {
    if (phase !== 'open') return;
    const id = setTimeout(() => {
      sound.open();
      setPhase('roll');
    }, OPEN_MS);
    return () => clearTimeout(id);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'roll') return;
    const { spin } = plan;
    const halt = setTimeout(() => {
      sound.stop();
      setStopped(true);
    }, spin.ms);
    const end = setTimeout(() => setPhase('reveal'), spinEnd(spin) + REVEAL_PAUSE_MS);
    const timers = () => {
      clearTimeout(halt);
      clearTimeout(end);
    };
    if (typeof requestAnimationFrame !== 'function') return timers;
    const t0 = performance.now();
    let last = -1;
    let frame = 0;
    const place = (now: number) => {
      const ms = Math.max(0, now - t0);
      const p = reelAt(ms, spin);
      const el = belt.current;
      if (el) {
        el.style.setProperty('--ef-cs-p', (LEAD + p).toFixed(4));
        el.parentElement?.toggleAttribute('data-fast', ms < spin.ms * FAST_UNTIL);
      }
      const cell = Math.floor(p + 0.5);
      if (cell !== last) {
        if (last >= 0 && ms < spin.ms) sound.tick(now, Math.min(1, ms / spin.ms) ** 2);
        last = cell;
      }
      if (ms < spin.ms) frame = requestAnimationFrame(place);
    };
    frame = requestAnimationFrame(place);
    return () => {
      cancelAnimationFrame(frame);
      timers();
    };
  }, [phase]);
  useEffect(() => {
    if (!shown) return;
    const el = belt.current;
    if (el) {
      el.style.setProperty('--ef-cs-p', String(plan.at));
      el.parentElement?.removeAttribute('data-fast');
    }
    setStopped(true);
    sound.reveal(top ? rankOf(top) : null);
    button.current?.focus();
  }, [shown]);
  const body = (
    <div class="rlc-veil ef-case" role="dialog" aria-modal="true" aria-label={title} data-phase={phase} onClick={shown ? undefined : skip}>
      <div class="ef-cs-box">
        <header class="ef-cs-head">
          <span class="ef-cs-source" aria-hidden="true">
            {stake.length ? (
              stake.slice(0, 3).map((art, i) => (
                <span key={i} class="ef-cs-shard">
                  {art ? <img src={art} alt="" draggable={false} /> : null}
                </span>
              ))
            ) : chest ? (
              <img class="ef-cs-crate" src={chest} alt="" draggable={false} />
            ) : null}
          </span>
          <span class="ef-cs-name">
            <small>{note ?? t(stake.length ? 'csRerolling' : 'csOpening')}</small>
            <b>{name ?? title}</b>
          </span>
        </header>
        <div class="ef-cs-window" aria-hidden="true">
          <div class="ef-cs-track" data-stopped={stopped ? '' : undefined}>
            <div class="ef-cs-belt" ref={belt} style={{ '--ef-cs-p': String(LEAD) }}>
              {plan.strip.map((cell, n) => {
                const won = n === plan.at;
                return <CellView key={n} cell={won && shown ? prizeCell(top) : cell} won={won && stopped} />;
              })}
            </div>
          </div>
          <i class="ef-cs-needle" />
        </div>
      </div>
      {shown ? (
        <div class="ef-cs-reveal">
          <h2 class="ef-cs-title">{title}</h2>
          {plan.order.length ? (
            <div class="ef-cs-tray" data-count={plan.order.length > 4 ? 'many' : String(plan.order.length)}>
              {plan.order.map((p, i) => (
                <div key={i} class="ef-cs-prize" data-rank={rankAttr(rankOf(p))} style={{ '--ef-cs-n': String(Math.min(i, 12)) }}>
                  {p.art ? <img src={p.art} alt="" draggable={false} /> : <span class="ef-cs-noart" aria-hidden="true" />}
                  <span>
                    {p.name}
                    {p.count && p.count > 1 ? ` ×${p.count}` : ''}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p class="ef-cs-empty">{t('lootRevealEmpty')}</p>
          )}
          <button ref={button} type="button" class="rlc-button" data-variant="primary" onClick={onClose}>
            {t('csContinue')}
          </button>
        </div>
      ) : (
        <small class="ef-cs-hint">{t('csSkip')}</small>
      )}
    </div>
  );
  const root = document.getElementById('rlc-root');
  return root ? createPortal(body, root) : body;
}
