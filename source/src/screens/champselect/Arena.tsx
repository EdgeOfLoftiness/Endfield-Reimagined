import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n';
import type { Champion } from '../../data/gamedata';
import type { ArenaRound } from './logic';
import { Badge, BRAVERY_ICON, subteamLabel } from './Teams';
import { localRect } from '../../ui/geometry';

export function ArenaOrder({ rounds, mine }: { rounds: ArenaRound[]; mine: number }) {
  if (!rounds.length) return null;
  return (
    <ol class="rlc-cs-rounds" aria-label={t('csPickOrder')}>
      <li class="rlc-cs-rounds-title" aria-hidden="true">
        {t('csPickOrder')}
      </li>
      {rounds.map((r, i) => (
        <li key={i} class="rlc-cs-rd" data-state={r.state} aria-current={r.state === 'now' ? 'step' : undefined}>
          <b aria-hidden="true">{i + 1}</b>
          <span>
            {r.teams.map((team) => (
              <i key={team} data-team={team % 8}>
                {subteamLabel(team)}
                {team === mine ? ` (${t('socYou').toLowerCase()})` : ''}
              </i>
            ))}
          </span>
        </li>
      ))}
    </ol>
  );
}

interface CrowdProps {
  ids: number[];
  champions: Map<number, Champion>;
  taken: Map<number, unknown>;
}

export function CrowdFavs({ ids, champions, taken }: CrowdProps) {
  if (!ids.length) return null;
  return (
    <div class="rlc-cs-favs" role="group" aria-label={t('csCrowdFavs')}>
      <span>
        <Badge kind="crowd" /> {t('csCrowdFavs')}
      </span>
      {ids.map((id) => {
        const champ = champions.get(id);
        return (
          <i key={id} class="rlc-cs-fv" data-fav={id} data-taken={taken.has(id) ? 'true' : undefined} role="img" aria-label={champ?.name} title={champ?.name}>
            {champ?.icon ? <img src={champ.icon} alt="" /> : null}
          </i>
        );
      })}
    </div>
  );
}

export const FAV_MS = 3000;
const FAV_HOME_MS = 2200;

export function CrowdIntro({ ids, champions }: Omit<CrowdProps, 'taken'>) {
  const [home, setHome] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => setHome(true), FAV_HOME_MS);
    return () => clearTimeout(timer);
  }, []);
  useLayoutEffect(() => {
    if (!home) return;
    const screen = box.current?.closest('.rlc-champselect');
    for (const el of box.current?.querySelectorAll<HTMLElement>('.rlc-cs-fvb > i') ?? []) {
      const target = screen?.querySelector(`.rlc-cs-favs [data-fav="${el.dataset.fav}"]`);
      const to = target ? localRect(target) : null;
      const from = localRect(el);
      if (to?.width && from.width) el.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
    }
  }, [home]);
  return (
    <div ref={box} class="rlc-cs-favshow" aria-hidden="true" data-home={home ? 'true' : undefined}>
      <small>{t('csCrowdChose')}</small>
      <strong>{t('csCrowdFavs')}</strong>
      <div>
        {ids.map((id, i) => {
          const champ = champions.get(id);
          return (
            <span key={id} class="rlc-cs-fvb" style={{ '--i': String(i) }}>
              <i data-fav={id}>{champ?.icon ? <img src={champ.icon} alt="" /> : null}</i>
              <b>{champ?.name ?? ''}</b>
            </span>
          );
        })}
      </div>
      <em>{t('csCrowdBonus')}</em>
    </div>
  );
}

const REEL_FACES = 10;

export function BraveReel({ champions, seed }: { champions: Map<number, Champion>; seed: number }) {
  const [spin, setSpin] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setSpin(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const all = [...champions.values()].filter((c) => c.id > 0 && c.icon);
  const step = Math.max(1, Math.floor(all.length / REEL_FACES));
  const faces = all.length ? Array.from({ length: Math.min(REEL_FACES, all.length) }, (_, i) => all[(Math.abs(seed) * 7 + i * step) % all.length]!.icon) : [];
  return (
    <div class="rlc-cs-reel" aria-hidden="true" data-spin={spin ? 'true' : undefined}>
      <span>
        <div style={{ transform: spin ? `translateY(-${(faces.length / (faces.length + 1)) * 100}%)` : undefined }}>
          {[...faces, BRAVERY_ICON].map((src, i) => (
            <i key={i} style={{ backgroundImage: `url("${src}")` }} />
          ))}
        </div>
      </span>
      <i class="rlc-cs-reel-flash" />
    </div>
  );
}
