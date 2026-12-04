import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Deck } from '../../endfield/home/Deck';
import type { Lcu } from '../../lcu';
import { t } from '../../i18n';
import { prefs, setPrefs } from '../../shell/prefs';
import { homeIframe } from '../../shell/sound';
import { Button } from '../../ui/Button';
import { Crossfade } from '../../ui/Crossfade';
import { useEscape } from '../../ui/useEscape';
import { getJson } from '../profile/data';
import { mountRiotFrame, openClientAction } from './riotFrame';
import type { LootTab } from '../collection/Loot';
import { NAV_URL, SKINS_URL, needsSkins, pageUrl, parseNav, parsePage, type FeaturedLink, type FeaturedPage, type FeaturedTab, type SkinInfo } from './featured';
import { Safe } from '../../shell/Boundary';
import { localRect, type Box } from '../../ui/geometry';

export function shortPatch(version: string | null | undefined): string | null {
  const match = /^(\d+)\.(\d+)\./.exec(version ?? '');
  return match ? `${match[1]}.${match[2]}` : null;
}

export function patchNotesUrl(locale: string | null | undefined): string {
  const safe = /^[a-z]{2}_[A-Z]{2}$/.test(locale ?? '') ? locale!.toLowerCase().replace('_', '-') : 'en-us';
  return `https://www.leagueoflegends.com/${safe}/news/tags/patch-notes/`;
}

type Load = (url: string) => Promise<unknown>;

export function Home({ version, locale, onPlay, onStore, onEvents, onLoot, onProfile, lcu, open = (url) => window.open(url, '_blank'), load = getJson }: { version: string | null; locale: string | null; onPlay: () => void; onStore?: () => void; onEvents?: () => void; onLoot?: (tab: LootTab, bannerId: string | null) => void; onProfile?: () => void; lcu?: Lcu; open?: (url: string) => unknown; load?: Load }) {
  const patch = shortPatch(version);
  const openNotes = () => {
    try {
      if (!open(patchNotesUrl(locale))) window.Toast?.error(t('openFailed'));
    } catch {
      window.Toast?.error(t('openFailed'));
    }
  };
  const follow = (l: FeaturedLink): unknown => {
    if (l.kind === 'store') return onStore?.();
    if (l.kind === 'events') return onEvents?.();
    if (l.kind === 'loot') return onLoot?.(l.tab, l.bannerId);
    if (l.kind === 'play') return onPlay();
    if (l.kind === 'client') return openClientAction(l.type, l.payload);
    return open(l.url);
  };
  const bare = prefs.value.homeBare;
  const deck = !!lcu && prefs.value.homeView === 'deck';
  const eye = useRef<HTMLButtonElement>(null);
  useEyeGlide(eye, bare);
  const toggle = (e: MouseEvent) => {
    eyeFrom = localRect(e.currentTarget as HTMLElement);
    setPrefs({ homeBare: !bare });
  };
  if (bare)
    return (
      <section class="rlc-home" data-bare="true">
        <div class="rlc-home-corner">
          <button ref={eye} type="button" class="rlc-home-bare" aria-label={t('homeBareOff')} title={t('homeBareOff')} onClick={toggle}>
            <EyeIcon off />
          </button>
        </div>
      </section>
    );
  return (
    <section class="rlc-home" data-view={lcu ? prefs.value.homeView : undefined}>
      {deck && lcu ? (
        <Safe>
          <Deck lcu={lcu} onProfile={onProfile} onEvents={onEvents} />
        </Safe>
      ) : (
        <Featured load={load} locale={locale} onLink={follow} />
      )}
      <div class="rlc-home-play">
        <Button variant="primary" onClick={onPlay}>
          {t('play')}
        </Button>
      </div>
      <div class="rlc-home-patch">
        {lcu ? (
          <div class="rlc-home-views" role="group" aria-label={t('homeView')}>
            {(
              [
                ['deck', 'homeDeck'],
                ['bulletin', 'homeBulletin'],
              ] as const
            ).map(([v, k]) => (
              <button type="button" key={v} aria-pressed={prefs.value.homeView === v} onClick={() => setPrefs({ homeView: v })}>
                {t(k)}
              </button>
            ))}
          </div>
        ) : null}
        <button ref={eye} type="button" class="rlc-home-bare" aria-label={t('homeBareOn')} title={t('homeBareOn')} onClick={toggle}>
          <EyeIcon />
        </button>
        <Button variant="pill" onClick={openNotes}>
          {patch ? <strong>Patch {patch}</strong> : null}
          {t('patchNotes')}
        </Button>
      </div>
    </section>
  );
}

const AUTOPLAY_MS = 8000;
const EMPTY: FeaturedPage = { masthead: null, slides: [] };

function Featured({ load, locale, onLink }: { load: Load; locale: string | null; onLink: (l: FeaturedLink) => void }) {
  const [tabs, setTabs] = useState<FeaturedTab[]>([]);
  const [tabId, setTabId] = useState<string | null>(null);
  const [page, setPage] = useState<FeaturedPage>(EMPTY);
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [popup, setPopup] = useState<{ title: string; url: string; frameId: string } | null>(null);
  const follow = (l: FeaturedLink) => (l.kind === 'iframe' ? setPopup({ title: l.title, url: l.url, frameId: l.frameId }) : onLink(l));
  useEffect(() => {
    let live = true;
    void load(NAV_URL).then((nav) => {
      if (!live) return;
      const list = parseNav(nav, locale);
      setTabs(list);
      setTabId((cur) => cur ?? list[0]?.id ?? null);
    });
    return () => void (live = false);
  }, [load, locale]);
  const tab = tabs.find((x) => x.id === tabId) ?? null;
  useEffect(() => {
    homeIframe.value = tab?.kind === 'embed';
    return () => void (homeIframe.value = false);
  }, [tab?.kind]);
  useEffect(() => {
    setPage(EMPTY);
    setIndex(0);
    if (!tab || tab.kind !== 'page') return;
    let live = true;
    void load(pageUrl(tab.id)).then(async (p) => {
      const skins = needsSkins(p) ? ((await load(SKINS_URL)) as Record<string, SkinInfo> | null) : null;
      if (live) setPage(parsePage(p, skins));
    });
    return () => void (live = false);
  }, [tab?.id, load]);
  const slides = page.slides;
  const still = hold || prefs.value.motion === 'off' || slides.length < 2;
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [still, slides.length, index]);
  const slide = slides[index] ?? null;
  const m = page.masthead;
  const image = slide?.image ?? m?.image;
  if (!tabs.length) return null;
  const go = (step: number) => setIndex((i) => (i + step + slides.length) % slides.length);
  const video = !slide && m?.video && prefs.value.video && prefs.value.motion !== 'off' ? m.video : null;
  return (
    <div class="rlc-feat" data-kind={tab?.kind} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      {tab?.kind === 'page' ? <Crossfade src={image} class="rlc-feat-bg" position="center 30%" /> : null}
      {tab?.kind === 'page' && video ? <video class="rlc-feat-bg rlc-feat-video" key={video} src={video} poster={m?.image ?? undefined} autoplay muted loop playsInline /> : null}
      {tab?.kind === 'embed' ? <RiotFrame class="rlc-feat-embed" key={tab.url} id={tab.frameId} url={tab.url} title={tab.title} /> : null}
      <div class="rlc-feat-side">
      <nav class="rlc-feat-tabs" aria-label={t('featured')}>
        {tabs.map((x) => (
          <button type="button" key={x.id} aria-current={x.id === tabId ? 'true' : undefined} onClick={() => setTabId(x.id)}>
            {x.title}
          </button>
        ))}
      </nav>
      {tab?.kind === 'page' && (slide || m) ? (
        <div class="rlc-feat-info">
          {m?.supertitle ? <span class="rlc-feat-super">{m.supertitle}</span> : null}
          {!slide && m?.logo ? <img class="rlc-feat-logo" src={m.logo} alt={m.title || tab.title} /> : null}
          {slide?.title || m?.title ? <h2 class="rlc-feat-title">{slide?.title || m?.title}</h2> : null}
          {!slide && m?.subtitle ? <p class="rlc-feat-sub">{m.subtitle}</p> : null}
          {!slide && m?.description ? <p class="rlc-feat-desc">{m.description}</p> : null}
          <div class="rlc-feat-links">
            {slide?.store ? (
              <button type="button" class="rlc-button" data-variant="pill" onClick={() => onLink({ title: t('seeInStore'), kind: 'store' })}>
                {t('seeInStore')}
              </button>
            ) : null}
            {(slide ? [] : (m?.links ?? [])).map((l) => (
              <button type="button" key={l.title} class="rlc-button" data-variant="pill" onClick={() => follow(l)}>
                {l.title}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      </div>
      {slides.length > 1 ? (
        <div class="rlc-feat-strip">
          <button type="button" class="rlc-feat-arrow" aria-label={t('previous')} onClick={() => go(-1)}>
            ‹
          </button>
          {slides.map((x, i) => (
            <button type="button" key={x.id} class="rlc-feat-thumb" aria-label={x.title} aria-pressed={i === index} style={{ backgroundImage: `url("${x.image}")` }} onClick={() => setIndex(i)} />
          ))}
          <button type="button" class="rlc-feat-arrow" aria-label={t('next')} onClick={() => go(1)}>
            ›
          </button>
        </div>
      ) : null}
      {popup ? <FramePopup link={popup} onClose={() => setPopup(null)} /> : null}
    </div>
  );
}

function FramePopup({ link, onClose }: { link: { title: string; url: string; frameId: string }; onClose: () => void }) {
  useEscape(onClose);
  return (
    <div class="rlc-veil" role="dialog" aria-modal="true" aria-label={link.title}>
      <div class="rlc-feat-popup">
        <RiotFrame class="rlc-feat-frame" id={link.frameId} url={link.url} title={link.title} />
        <button type="button" class="rlc-button" data-variant="pill" onClick={onClose}>
          {t('close')}
        </button>
      </div>
    </div>
  );
}

function RiotFrame({ id, url, title, class: cls }: { id: string; url: string; title: string; class: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [plain, setPlain] = useState(false);
  useEffect(() => {
    const cleanup = box.current ? mountRiotFrame(box.current, { id, url }) : null;
    if (!cleanup) setPlain(true);
    return cleanup ?? undefined;
  }, [id, url]);
  return plain ? <iframe class={cls} src={url} title={title} /> : <div ref={box} class={cls} data-riot-frame="true" />;
}

function EyeIcon({ off = false }: { off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7" />
      {off ? <path d="M4 4l16 16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /> : null}
    </svg>
  );
}

let eyeFrom: Box | null = null;
export const EYE_GLIDE_MS = 560;

function useEyeGlide(eye: { current: HTMLButtonElement | null }, bare: boolean): void {
  useLayoutEffect(() => {
    const from = eyeFrom;
    eyeFrom = null;
    const el = eye.current;
    if (!from || !el || prefs.value.motion === 'off' || typeof el.animate !== 'function') return;
    const to = localRect(el);
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    if (!dx && !dy) return;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 1 }, { transform: 'none', opacity: 1 }], {
      duration: prefs.value.motion === 'reduced' ? 200 : EYE_GLIDE_MS,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
  }, [bare]);
}
