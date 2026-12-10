import { asset } from './assets';

export interface VaultTrack {
  id: string;
  title: string;
  artists: string;
  seconds: number;
  added: number;
}

export interface Vault {
  durable: boolean;
  list(): Promise<VaultTrack[]>;
  get(id: string): Promise<Blob | null>;
  put(meta: VaultTrack, data: Blob): Promise<void>;
  remove(id: string): Promise<void>;
}

export const VAULT_PAGE = 'vault.html';
export const VAULT_WAIT_MS = 4000;
export const VAULT_CALL_MS = 30000;
export const TRACK_ID = /^[a-z0-9-]{1,48}$/;
const TEXT_MAX = 80;

const amount = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);

export function cleanTrack(v: unknown): VaultTrack | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.id !== 'string' || !TRACK_ID.test(o.id)) return null;
  if (typeof o.title !== 'string' || !o.title.trim()) return null;
  return {
    id: o.id,
    title: o.title.trim().slice(0, TEXT_MAX),
    artists: typeof o.artists === 'string' ? o.artists.trim().slice(0, TEXT_MAX) : '',
    seconds: Math.round(amount(o.seconds)),
    added: amount(o.added),
  };
}

export function memoryVault(): Vault {
  const tracks = new Map<string, VaultTrack>();
  const audio = new Map<string, Blob>();
  return {
    durable: false,
    list: async () => [...tracks.values()],
    get: async (id) => audio.get(id) ?? null,
    put: async (meta, data) => {
      tracks.set(meta.id, meta);
      audio.set(meta.id, data);
    },
    remove: async (id) => {
      tracks.delete(id);
      audio.delete(id);
    },
  };
}

type Reply = { vault?: unknown; ok?: unknown; result?: unknown; error?: unknown };
type Call = { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> };

const CLOSED = 'vault closed';
const RELOADED = 'vault reloaded';

const inMemory = async (blob: Blob): Promise<Blob> => new Blob([await blob.arrayBuffer()], { type: blob.type });

export function frameVault(url: string = asset(VAULT_PAGE), wait: number = VAULT_WAIT_MS, doc: Document = document): Promise<Vault | null> {
  return new Promise((resolve) => {
    const view = doc.defaultView;
    let origin = '';
    try {
      origin = new URL(url, doc.baseURI).origin;
    } catch {
    }
    if (!view || !origin || origin === 'null') return resolve(null);

    const frame = doc.createElement('iframe');
    frame.hidden = true;
    frame.tabIndex = -1;
    frame.style.display = 'none';
    frame.setAttribute('aria-hidden', 'true');
    frame.dataset.efVault = '';
    frame.src = url;

    const calls = new Map<number, Call>();
    let seq = 0;
    let live: Promise<boolean> = Promise.resolve(false);
    let answer: ((ok: boolean) => void) | null = null;

    const drop = (why: string) => {
      for (const c of calls.values()) {
        clearTimeout(c.timer);
        c.reject(new Error(why));
      }
      calls.clear();
    };

    const mount = (): Promise<boolean> => {
      for (const stray of doc.querySelectorAll('iframe[data-ef-vault]')) if (stray !== frame) stray.remove();
      if (frame.isConnected && frame.contentWindow) return live;
      drop(RELOADED);
      live = new Promise<boolean>((ok) => {
        const done = (v: boolean) => {
          clearTimeout(timer);
          if (answer === done) answer = null;
          ok(v);
        };
        const timer = setTimeout(() => done(false), wait);
        answer = done;
      });
      doc.documentElement.append(frame);
      return live;
    };

    const send = (op: string, args: Record<string, unknown>): Promise<unknown> =>
      new Promise((ok, fail) => {
        const target = frame.contentWindow;
        if (!target) return fail(new Error(CLOSED));
        const id = ++seq;
        const timer = setTimeout(() => {
          calls.delete(id);
          fail(new Error('vault timed out'));
        }, VAULT_CALL_MS);
        calls.set(id, { resolve: ok, reject: fail, timer });
        target.postMessage({ vault: id, op, args }, origin);
      });

    const call = async (op: string, args: Record<string, unknown> = {}): Promise<unknown> => {
      for (let attempt = 0; ; attempt++) {
        if (!(await mount())) throw new Error('vault unavailable');
        try {
          return await send(op, args);
        } catch (e) {
          const lost = e instanceof Error && (e.message === CLOSED || e.message === RELOADED);
          if (!lost || attempt > 0) throw e;
        }
      }
    };

    const vault: Vault = {
      durable: true,
      list: async () => {
        const rows = await call('list');
        return Array.isArray(rows) ? rows.map(cleanTrack).filter((t): t is VaultTrack => t !== null) : [];
      },
      get: async (id) => {
        const blob = await call('get', { id });
        return blob instanceof Blob ? blob : null;
      },
      put: async (meta, data) => void (await call('put', { meta, data: await inMemory(data) })),
      remove: async (id) => void (await call('remove', { id })),
    };

    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.contentWindow || e.origin !== origin) return;
      const m = e.data as Reply | null;
      if (typeof m !== 'object' || m === null) return;
      if (m.vault === 'ready') return answer ? answer(true) : drop(RELOADED);
      if (m.vault === 'unavailable') return answer?.(false);
      if (typeof m.vault !== 'number') return;
      const hit = calls.get(m.vault);
      if (!hit) return;
      calls.delete(m.vault);
      clearTimeout(hit.timer);
      if (m.ok === true) hit.resolve(m.result);
      else hit.reject(new Error(typeof m.error === 'string' ? m.error : 'vault error'));
    };

    view.addEventListener('message', onMessage);
    void mount().then((ok) => {
      if (!ok) {
        view.removeEventListener('message', onMessage);
        frame.remove();
      }
      resolve(ok ? vault : null);
    });
  });
}
let opened: Promise<Vault> | null = null;

export const openVault = (): Promise<Vault> =>
  (opened ??= frameVault().then(
    (v) => v ?? memoryVault(),
    () => memoryVault(),
  ));

export function forgetVault(): void {
  opened = null;
}
