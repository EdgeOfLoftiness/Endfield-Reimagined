import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { background, deleteMedia, putMedia, setBackground, type BgSettings } from '../../theme/background';
import { two } from '../format';
import { THEME_LOBBY_WALL, useWalls, wallThumb, wallUrl } from '../walls';

export const WALL_PREFIX = 'ef-wall-';

type Current = { kind: 'theme' } | { kind: 'wall'; file: string } | { kind: 'custom' };

export function currentWall(settings: BgSettings | null | undefined): Current {
  const entry = settings?.screens?.lobby;
  if (!entry || entry.kind === 'none') return { kind: 'theme' };
  if (entry.kind === 'file' && entry.key.startsWith(WALL_PREFIX)) return { kind: 'wall', file: `${entry.key.slice(WALL_PREFIX.length)}.jpg` };
  return { kind: 'custom' };
}

export async function applyWall(file: string | null): Promise<void> {
  const settings = background.value;
  const screens = { ...settings.screens };
  const lobby = screens.lobby;
  const prev = lobby?.kind === 'file' && lobby.key.startsWith(WALL_PREFIX) ? lobby.key : null;
  if (file) {
    const key = WALL_PREFIX + file.replace(/\.jpg$/i, '');
    const res = await fetch(wallUrl(file));
    const blob = new Blob([await res.arrayBuffer()], { type: 'image/jpeg' });
    if (!(await putMedia(key, blob))) throw new Error('The background could not be saved');
    screens.lobby = { kind: 'file', key, mime: 'image/jpeg' };
  } else {
    delete screens.lobby;
  }
  setBackground({ ...settings, scope: 'screens', screens });
  const next = screens.lobby;
  if (prev && !(next?.kind === 'file' && next.key === prev)) void deleteMedia(prev);
}

const DIALOG = { role: 'dialog' } as Record<string, string>;

export function LobbyTools({ canInvite, inviteLabel, onInvite, children }: { canInvite: boolean; inviteLabel: string; onInvite: () => void; children?: ComponentChildren }) {
  const walls = useWalls();
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const wallButton = useRef<HTMLButtonElement>(null);
  const wallPanel = useRef<HTMLDivElement>(null);
  const current = currentWall(background.value);
  const index = current.kind === 'wall' ? walls.findIndex((w) => w.file === current.file) : -1;

  useEffect(() => {
    box.current?.closest('#rlc-root')?.removeAttribute('data-ef-gallery');
  }, []);
  useEffect(() => {
    if (!open) return;
    const root = box.current?.closest('#rlc-root');
    root?.setAttribute('data-ef-gallery', '');
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!wallButton.current?.contains(target) && !wallPanel.current?.contains(target)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      root?.removeAttribute('data-ef-gallery');
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  const pick = async (id: string, file: string | null) => {
    if (busy) return;
    setBusy(id);
    try {
      await applyWall(file);
    } catch (err) {
      console.warn('[endfield] lobby background', err);
      window.Toast?.error('Wallpaper could not be applied');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div class="ef-lobby-tools" ref={box}>
      <button type="button" class="ef-tool" data-kind="invite" disabled={!canInvite} onClick={onInvite}>
        <b>+</b>
        <span>{inviteLabel}</span>
      </button>
      <button
        type="button"
        ref={wallButton}
        class="ef-tool"
        data-kind="wallpaper"
        aria-label="Lobby wallpaper"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpened(true);
          setOpen((o) => !o);
        }}
      >
        <i class="ef-tool-thumb" style={{ backgroundImage: `url("${wallThumb(index >= 0 ? walls[index]!.file : THEME_LOBBY_WALL)}")` }} />
        <span class="ef-tool-text">
          Wallpaper
          <small>{index >= 0 ? `${two(index + 1)} / ${walls.length}` : current.kind === 'custom' ? 'CUSTOM' : 'THEME'}</small>
        </span>
      </button>
      {children}
      <div class="ef-wp-panel" ref={wallPanel} {...DIALOG} aria-label="Lobby wallpaper" hidden={!open}>
        <p class="ef-wp-head">LOBBY WALLPAPER  //  ENDFIELD</p>
        <div class="ef-wp-grid">
          {opened ? (
            <>
              <button type="button" class="ef-wp-tile" data-default="" aria-pressed={current.kind === 'theme'} disabled={busy === 'default'} onClick={() => void pick('default', null)}>
                <span>THEME</span>
              </button>
              {walls.map((w, i) => (
                <button
                  key={w.file}
                  type="button"
                  class="ef-wp-tile"
                  data-file={w.file}
                  title={`ART ${w.artist}`}
                  style={{ backgroundImage: `url("${wallThumb(w.file)}")` }}
                  aria-pressed={current.kind === 'wall' && current.file === w.file}
                  disabled={busy === w.file}
                  onClick={() => void pick(w.file, w.file)}
                >
                  <span>{two(i + 1)}</span>
                </button>
              ))}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
