import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n';
import type { Spell } from '../../data/gamedata';
import { request } from '../../lcu/request';
import type { TeamBuilderDirect_SkinSelectorSkin } from '../../lcu/types';
import { SkinPreview } from '../../ui/SkinPreview';
import { useAction } from '../../ui/useAction';
import { getJson } from '../profile/data';
import { chooseRoseChroma, chooseRoseSkin, requestRoseMods, roseChoice, roseMods, roseModSelected, selectRoseMod } from '../../plugins/rose';
import type { Cell } from './logic';
import { RecommendIcon } from './RecommendIcon';
import { localRect } from '../../ui/geometry';

const MY_SELECTION = '/lol-champ-select/v1/session/my-selection';

type Skin = TeamBuilderDirect_SkinSelectorSkin;
interface Chroma {
  id: number;
  name: string;
  unlocked: boolean;
  colors?: string[];
  chromaPreviewPath?: string;
}

export const CHROMA_HIDE_MS = 160;

export function SkinCarousel({ skins, me, rose = false, pick = null, onPick, flow = false }: { skins: Skin[]; me: Cell; rose?: boolean; pick?: number | null; onPick?: (id: number | null) => void; flow?: boolean }) {
  const apply = useAction((selectedSkinId: number) => request('PATCH', MY_SELECTION, { selectedSkinId }));
  const shown = skins.filter((s) => !s.disabled && (s.unlocked || rose));
  const parent = skinOf(shown, pick ?? me.selectedSkinId);
  const pickedChroma = rose ? roseChoice.value?.chroma : null;
  const chroma = pickedChroma && parent && skinOf([parent], pickedChroma.id) ? pickedChroma : null;
  const modSkin = parent ? (chroma?.id ?? parent.id) : 0;
  useEffect(() => {
    if (rose && modSkin) requestRoseMods(me.championId, modSkin);
  }, [rose, modSkin, me.championId]);
  if (shown.length === 0) return null;

  const chooseSkin = (s: Skin) => {
    if (s.unlocked) {
      onPick?.(null);
      if (s.id !== me.selectedSkinId) apply.run(s.id);
    } else onPick?.(s.id);
    if (rose) chooseRoseSkin(s.name);
  };
  const chooseChroma = (p: Skin, c: Chroma) => {
    if (c.unlocked && p.unlocked) {
      onPick?.(null);
      apply.run(c.id);
    } else if (p.unlocked) {
      onPick?.(null);
      if (me.selectedSkinId !== p.id) apply.run(p.id);
    } else onPick?.(p.id);
    if (rose) chooseRoseChroma(p.name, { id: c.id, name: c.name, championId: me.championId, baseSkinId: p.id });
  };
  const chromas = parent ? chromasOf(parent, rose) : [];
  const mods = rose && roseMods.value?.skinId === modSkin ? roseMods.value.mods : [];
  const [hovered, setHovered] = useState<{ skin: Skin; x: number } | null>(null);
  const [peek, setPeek] = useState<number | null>(null);
  const [previewing, setPreviewing] = useState<number | null>(null);
  const hide = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const carousel = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(hide.current), []);
  const keep = () => clearTimeout(hide.current);
  const hideSoon = () => {
    clearTimeout(hide.current);
    hide.current = setTimeout(() => setHovered(null), CHROMA_HIDE_MS);
  };
  const showChromas = (s: Skin, el: HTMLElement) => {
    keep();
    const box = carousel.current ? localRect(carousel.current) : null;
    const r = localRect(el);
    setHovered({ skin: s, x: r.left + r.width / 2 - (box?.left ?? 0) });
    setPeek(null);
  };
  const popList = hovered ? chromasOf(hovered.skin, true) : [];
  const popCurrent = popList.find((c) => c.id === peek) ?? popList.find((c) => c.id === (chroma?.id ?? me.selectedSkinId)) ?? popList[0];
  const at = Math.max(0, parent ? shown.indexOf(parent) : 0);
  const flowStyle = (i: number) => {
    const o = i - at;
    const a = Math.abs(o);
    return { transform: `translateX(calc(-50% + ${o * 62 - Math.sign(o) * a * (a - 1) * 6}%)) scale(${1 - Math.min(a, 3) * 0.16})`, opacity: a > 2 ? 0 : 1 - a * 0.38, zIndex: 10 - Math.min(a, 9), pointerEvents: a > 2 ? 'none' : undefined };
  };
  const modButtons = mods.map((m) => {
    const on = roseModSelected.value === m.id;
    return (
      <button type="button" key={m.id} class="rlc-cs-skin rlc-cs-mod" data-rose="" aria-label={m.name} title={m.name} aria-pressed={on} onClick={() => selectRoseMod(me.championId, modSkin, on ? null : m)}>
        {m.thumbnailUrl ? <img src={m.thumbnailUrl} alt="" /> : <span class="rlc-cs-mod-name">{m.name}</span>}
        <span class="rlc-cs-rose-badge">{t('roseCustom')}</span>
      </button>
    );
  });
  const step = (by: number) => {
    const next = shown[at + by];
    if (next) chooseSkin(next);
  };
  return (
    <div class="rlc-cs-carousel" data-flow={flow ? 'true' : undefined} ref={carousel}>
      {hovered && !flow ? (
        <div class="rlc-cs-chroma-pop" data-solo={popCurrent ? undefined : 'true'} style={{ left: `${hovered.x}px` }} role="group" aria-label={popCurrent ? `${t('csChromas')} · ${hovered.skin.name}` : hovered.skin.name} onMouseEnter={keep} onMouseLeave={hideSoon}>
          {popCurrent ? (
            <>
              <div class="rlc-cs-chroma-preview">{popCurrent.chromaPreviewPath ? <img src={popCurrent.chromaPreviewPath} alt="" /> : null}</div>
              <p class="rlc-cs-chroma-name">{popCurrent.name}</p>
              <div class="rlc-cs-chroma-list">
                {popList.map((c) => {
                  const usable = rose || (c.unlocked && hovered.skin.unlocked);
                  const label = usable ? c.name : `${c.name} · ${t('csChromaLocked')}`;
                  return (
                    <button
                      type="button"
                      key={c.id}
                      class="rlc-cs-chroma"
                      data-locked={usable ? undefined : 'true'}
                      data-rose={rose && !(c.unlocked && hovered.skin.unlocked) ? '' : undefined}
                      aria-label={label}
                      title={label}
                      aria-pressed={chroma ? chroma.id === c.id : c.id === me.selectedSkinId}
                      disabled={!usable || apply.pending}
                      style={c.colors?.[0] ? { background: c.colors[0] } : undefined}
                      onMouseEnter={() => setPeek(c.id)}
                      onFocus={() => setPeek(c.id)}
                      onClick={() => chooseChroma(hovered.skin, c)}
                    />
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div class="rlc-cs-skin-preview">
                {hovered.skin.splashVideoPath ? <video key={hovered.skin.id} src={hovered.skin.splashVideoPath} poster={hovered.skin.splashPath} autoplay loop muted playsInline /> : hovered.skin.splashPath ? <img key={hovered.skin.id} src={hovered.skin.splashPath} alt="" /> : null}
              </div>
              <p class="rlc-cs-chroma-name">{hovered.skin.name}</p>
            </>
          )}
          <button type="button" class="rlc-cs-pv-open" onClick={() => (setPreviewing(peek ?? hovered.skin.id), setHovered(null))}>
            {t('pvPreview')}
          </button>
        </div>
      ) : null}
      {previewing ? <SkinPreview championId={me.championId} skinId={previewing} onClose={() => setPreviewing(null)} /> : null}
      <div class="rlc-cs-skins">
        {flow ? (
          <button type="button" class="rlc-cs-flow-nav" data-dir="prev" aria-label={t('previous')} title={t('previous')} disabled={apply.pending || at <= 0} onClick={() => step(-1)}>
            ‹
          </button>
        ) : null}
        {shown.map((s, i) => (
          <button
            type="button"
            key={s.id}
            class="rlc-cs-skin"
            data-rose={s.unlocked ? undefined : ''}
            data-chromas={chromasOf(s, true).length ? 'true' : undefined}
            style={flow ? flowStyle(i) : undefined}
            aria-label={s.name}
            title={s.name}
            aria-pressed={s === parent}
            disabled={apply.pending}
            onMouseEnter={(e) => showChromas(s, e.currentTarget)}
            onMouseLeave={hideSoon}
            onFocus={(e) => showChromas(s, e.currentTarget)}
            onBlur={hideSoon}
            onClick={() => chooseSkin(s)}
          >
            {s.tilePath ? <img src={s.tilePath} alt="" /> : null}
            {s.unlocked ? null : <span class="rlc-cs-rose-badge">ROSE</span>}
          </button>
        ))}
        {flow ? (
          <button type="button" class="rlc-cs-flow-nav" data-dir="next" aria-label={t('next')} title={t('next')} disabled={apply.pending || at >= shown.length - 1} onClick={() => step(1)}>
            ›
          </button>
        ) : (
          modButtons
        )}
      </div>
      {flow ? (
        <div class="rlc-cs-flow-foot">
          <span class="rlc-cs-flow-label">{t('tabSkins')}</span>
          <b key={parent?.id} class="rlc-cs-flow-name">
            {chroma?.name ?? parent?.name ?? ''}
          </b>
          <span class="rlc-cs-flow-dots" aria-hidden="true">
            {shown.map((s, i) => (
              <i key={s.id} data-on={i === at ? 'true' : undefined} />
            ))}
          </span>
          {modButtons.length ? <div class="rlc-cs-flow-mods">{modButtons}</div> : null}
        </div>
      ) : null}
      {parent && chromas.length ? (
        <div class="rlc-cs-chromas">
          {chromas.map((c) => (
            <button
              type="button"
              key={c.id}
              class="rlc-cs-chroma"
              data-rose={c.unlocked && parent.unlocked ? undefined : ''}
              aria-label={c.name}
              title={c.name}
              aria-pressed={chroma ? chroma.id === c.id : c.id === me.selectedSkinId}
              disabled={apply.pending}
              style={c.colors?.[0] ? { background: c.colors[0] } : undefined}
              onClick={() => chooseChroma(parent, c)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

const chromasOf = (s: Skin, all = false) => ((s.childSkins ?? []) as unknown as Chroma[]).filter((c) => all || c.unlocked);
export const skinOf = (skins: Skin[], id: number) => skins.find((s) => s.id === id || chromasOf(s, true).some((c) => c.id === id));

interface Ward {
  id: number;
  name: string;
  wardImagePath: string;
  ownership?: { owned?: boolean };
}
interface AccountLoadout {
  id: string;
  loadout?: Record<string, { itemId?: number }>;
}
const WARD_SLOT = 'WARD_SKIN_SLOT';

export function WardPicker({ summonerId }: { summonerId: number | null | undefined }) {
  const [wards, setWards] = useState<Ward[]>([]);
  const [account, setAccount] = useState<AccountLoadout | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!summonerId) return;
    let live = true;
    void getJson<Ward[]>(`/lol-collections/v1/inventories/${summonerId}/ward-skins`).then((w) => live && setWards((w ?? []).filter((x) => x.ownership?.owned)));
    void getJson<AccountLoadout[]>('/lol-loadouts/v4/loadouts/scope/account').then((l) => live && setAccount(l?.[0] ?? null));
    return () => void (live = false);
  }, [summonerId]);
  const equip = useAction(async (itemId: number) => {
    const id = account!.id;
    await request('PATCH', `/lol-loadouts/v4/loadouts/${id}`, { id, loadout: { [WARD_SLOT]: { inventoryType: 'WARD_SKIN', itemId } } });
    setAccount((a) => a && { ...a, loadout: { ...a.loadout, [WARD_SLOT]: { ...a.loadout?.[WARD_SLOT], itemId } } });
  });
  if (!account || wards.length === 0) return null;
  const current = wards.find((w) => w.id === account.loadout?.[WARD_SLOT]?.itemId) ?? wards[0]!;
  const label = `${t('csWard')}: ${current.name}`;
  return (
    <div class="rlc-cs-ward">
      <button type="button" class="rlc-cs-spell-slot" aria-label={label} title={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        {current.wardImagePath ? <img src={current.wardImagePath} alt="" /> : null}
      </button>
      {open ? (
        <div class="rlc-cs-spell-list rlc-cs-ward-list" role="menu" aria-label={t('csWard')}>
          {wards.map((w) => (
            <button
              type="button"
              role="menuitem"
              key={w.id}
              class="rlc-cs-spell-option"
              aria-label={w.name}
              title={w.name}
              aria-current={w === current ? 'true' : undefined}
              disabled={equip.pending}
              onClick={() => {
                setOpen(false);
                if (w !== current) equip.run(w.id);
              }}
            >
              {w.wardImagePath ? <img src={w.wardImagePath} alt="" loading="lazy" /> : w.name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function useKeystone(id: number | undefined): { name: string; iconPath: string } | null {
  const [perk, setPerk] = useState<{ name: string; iconPath: string } | null>(null);
  useEffect(() => {
    setPerk(null);
    if (!id) return;
    let live = true;
    void getJson<Array<{ id: number; name: string; iconPath: string }>>('/lol-perks/v1/perks').then((list) => live && setPerk(list?.find((p) => p.id === id) ?? null));
    return () => void (live = false);
  }, [id]);
  return perk;
}

export function Loadout({ me, spells, gameMode, pageName, keystone, onRunes, summonerId, runes = true, ward = true }: { me: Cell; spells: Map<number, Spell>; gameMode: string | null; pageName: string | null; keystone?: number; onRunes: (tab: 'editor' | 'recommender') => void; summonerId?: number | null; runes?: boolean; ward?: boolean }) {
  const rune = useKeystone(runes ? keystone : undefined);
  const [open, setOpen] = useState<1 | 2 | null>(null);
  const setSpells = useAction((body: { spell1Id?: number; spell2Id?: number }) => request('PATCH', MY_SELECTION, body));
  const available = [...spells.values()].filter((s) => !gameMode || s.gameModes.includes(gameMode)).sort((a, b) => a.name.localeCompare(b.name));
  const arena = gameMode === 'CHERRY';
  const fixed = arena || (available.length > 0 && available.length <= 2);
  const slots: Array<[1 | 2, number]> = [
    [1, me.spell1Id],
    [2, me.spell2Id],
  ];
  const choose = (slot: 1 | 2, id: number) => {
    setOpen(null);
    const [mine, other] = slot === 1 ? [me.spell1Id, me.spell2Id] : [me.spell2Id, me.spell1Id];
    if (id === mine) return;
    if (id === other) setSpells.run(slot === 1 ? { spell1Id: id, spell2Id: mine } : { spell1Id: mine, spell2Id: id });
    else setSpells.run(slot === 1 ? { spell1Id: id } : { spell2Id: id });
  };
  return (
    <div class="rlc-cs-loadout">
      <div class="rlc-cs-spell-slots">
        {slots.map(([slot, id]) => {
          const spell = spells.get(id);
          const label = `${t('spell')} ${slot}: ${spell?.name ?? id}`;
          return (
            <button type="button" key={slot} class="rlc-cs-spell-slot" aria-label={label} title={label} aria-expanded={fixed ? undefined : open === slot} disabled={fixed} onClick={() => setOpen(open === slot ? null : slot)}>
              {spell?.icon ? <img src={spell.icon} alt="" /> : String(id)}
            </button>
          );
        })}
        {open ? (
          <div class="rlc-cs-spell-list" role="menu">
            {available.map((s) => (
              <button type="button" role="menuitem" key={s.id} class="rlc-cs-spell-option" aria-label={s.name} title={s.name} disabled={setSpells.pending} onClick={() => choose(open, s.id)}>
                {s.icon ? <img src={s.icon} alt="" /> : s.name}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {!runes ? null : (
        <div class="rlc-cs-runes">
          {rune?.iconPath ? <img class="rlc-cs-keystone" src={rune.iconPath} alt={rune.name} title={rune.name} /> : null}
          <button type="button" class="rlc-cs-page-name" title={t('runeOpenEdit')} onClick={() => onRunes('editor')}>
            {pageName ?? t('runeNoPage')}
          </button>
          <button type="button" class="rlc-cs-rune-btn" aria-label={t('runeOpenRecommended')} title={t('runeOpenRecommended')} onClick={() => onRunes('recommender')}>
            <RecommendIcon />
            <span>{t('runeRecommender')}</span>
          </button>
          <button type="button" class="rlc-cs-rune-btn" aria-label={t('runeOpenEdit')} title={t('runeOpenEdit')} onClick={() => onRunes('editor')}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path fill="currentColor" d="M11.3 1.3a1 1 0 0 1 1.4 0l2 2a1 1 0 0 1 0 1.4L5.4 14H2v-3.4l9.3-9.3ZM3.5 11.2v1.3h1.3l7.7-7.7-1.3-1.3-7.7 7.7Z" />
            </svg>
            <span>{t('runeEditor')}</span>
          </button>
        </div>
      )}
      {ward ? <WardPicker summonerId={summonerId} /> : null}
    </div>
  );
}
