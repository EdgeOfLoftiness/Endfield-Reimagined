import { t } from '../i18n';
import { appBase } from './base';

export const BOOT_ID = 'rlc-boot';
export const BOOT_MAX_MS = 30_000;

const WIDE = `'Archivo Variable', 'Segoe UI', sans-serif`;

const css = (base: string) => `
@font-face { font-family: 'Urbanist Variable'; font-weight: 100 900; font-display: swap; src: url("${base}endfield/fonts/urbanist-latin-wght-normal.woff2") format("woff2"); }
@font-face { font-family: 'Archivo Variable'; font-weight: 100 900; font-stretch: 62% 125%; font-display: swap; src: url("${base}endfield/fonts/archivo-latin-wdth-normal.woff2") format("woff2"); }
#${BOOT_ID} { position: fixed; inset: 0; z-index: 2147483000; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
  background: repeating-linear-gradient(-45deg, rgba(239, 225, 214, 0.035) 0 1px, transparent 1px 6px), radial-gradient(ellipse 70% 60% at 50% 42%, #13213b 0%, #0b1426 55%, #0a0a1a 100%);
  color: #efe1d6; font-family: 'Urbanist Variable', 'Segoe UI', sans-serif; transition: opacity 0.45s ease; -webkit-app-region: drag; }
#${BOOT_ID}[data-leaving] { opacity: 0; pointer-events: none; }
#${BOOT_ID}::before, #${BOOT_ID}::after { position: absolute; left: 0; right: 0; height: 44px; display: flex; align-items: center; padding: 0 28px; box-sizing: border-box;
  color: #b59ca2; font: 700 10px ${WIDE}; font-stretch: 118%; letter-spacing: 0.3em; white-space: pre; background: rgba(10, 10, 26, 0.82); }
#${BOOT_ID}::before { content: "ENDFIELD INDUSTRIES  //  FIELD TERMINAL"; top: 0; border-bottom: 1px solid rgba(239, 225, 214, 0.27); }
#${BOOT_ID}::after { content: "TALOS-II  //  0118  //  BOOT SEQUENCE"; bottom: 0; justify-content: flex-end; border-top: 1px solid rgba(239, 225, 214, 0.27); }
#${BOOT_ID} .rlc-boot-mark { width: 150px; height: 150px; background: url("${base}endfield/img/endfield-logo.png") center / contain no-repeat; animation: rlc-boot-pulse 2.4s ease-in-out infinite; }
#${BOOT_ID} .rlc-boot-name { margin: 0; padding-left: 0.32em; font-size: 26px; font-weight: 800; letter-spacing: 0.32em; text-transform: uppercase; }
#${BOOT_ID} .rlc-boot-name span { margin-left: 0.4em; color: #e0709a; font-weight: 300; }
#${BOOT_ID} .rlc-boot-status { margin: 0; min-height: 1.2em; color: #b59ca2; font: 700 11px ${WIDE}; font-stretch: 118%; letter-spacing: 0.3em; text-transform: uppercase; }
#${BOOT_ID} .rlc-boot-bar { width: 240px; height: 3px; overflow: hidden; background: rgba(239, 225, 214, 0.12); }
#${BOOT_ID} .rlc-boot-bar::after { content: ''; display: block; width: 40%; height: 100%; background: linear-gradient(90deg, #b8296a 0 33.3%, #8f8de0 33.3% 66.6%, #d8b26a 66.6% 100%); animation: rlc-boot-slide 1.1s ease-in-out infinite; }
@keyframes rlc-boot-pulse { 50% { opacity: 0.72; transform: scale(0.96); } }
@keyframes rlc-boot-slide { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
@media (prefers-reduced-motion: reduce) { #${BOOT_ID} *, #${BOOT_ID} *::after { animation-duration: 3s !important; } }
`;

let timer: ReturnType<typeof setTimeout> | undefined;

export function showBoot(doc: Document = document): void {
  if (doc.getElementById(BOOT_ID)) return;
  const el = doc.createElement('div');
  el.id = BOOT_ID;
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  const style = doc.createElement('style');
  style.textContent = css(appBase);
  const mark = doc.createElement('div');
  mark.className = 'rlc-boot-mark';
  mark.setAttribute('aria-hidden', 'true');
  const name = doc.createElement('p');
  name.className = 'rlc-boot-name';
  name.append('Endfield', Object.assign(doc.createElement('span'), { textContent: 'Reimagined' }));
  const status = doc.createElement('p');
  status.className = 'rlc-boot-status';
  status.textContent = t('bootClient');
  const bar = doc.createElement('div');
  bar.className = 'rlc-boot-bar';
  el.append(style, mark, name, status, bar);
  doc.documentElement.append(el);
  (window as Window & { __rlcBoot?: { shown: number; hidden?: number } }).__rlcBoot = { shown: performance.now() };
  timer = setTimeout(() => hideBoot(doc), BOOT_MAX_MS);
}

export function bootStatus(text: string, doc: Document = document): void {
  const s = doc.querySelector(`#${BOOT_ID} .rlc-boot-status`);
  if (s && s.textContent !== text) s.textContent = text;
}

export function hideBoot(doc: Document = document): void {
  clearTimeout(timer);
  const el = doc.getElementById(BOOT_ID);
  if (!el || el.dataset.leaving !== undefined) return;
  el.dataset.leaving = '';
  const diag = (window as Window & { __rlcBoot?: { shown: number; hidden?: number } }).__rlcBoot;
  if (diag) diag.hidden = performance.now();
  setTimeout(() => el.remove(), 500);
}
