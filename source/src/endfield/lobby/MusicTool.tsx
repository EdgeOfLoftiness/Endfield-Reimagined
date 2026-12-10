import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { VolumeRow } from '../../screens/settings/controls';
import { homeMusicVolume, musicMuted, muteMusic, saveClientAudio, type AudioDoc, type ClientAudio } from '../../shell/sound';
import { spotifyCanControl, spotifyOnAir, spotifyTrack } from '../../plugins/spotify';
import { SpotifyBrowse, SpotifyNow, spotifyLinked } from '../ops/SpotifyDeck';
import { opsRequest } from '../../shell/nav';
import { setPrefs } from '../../shell/prefs';
import { currentTrack, skip } from '../radio';

type Level = 'musicVolume' | 'masterVolume';
const DIALOG = { role: 'dialog' } as Record<string, string>;
const pct = (v: number) => `${Math.round(v * 100)}%`;

const pending = signal<ClientAudio>({});
const draft = signal<Partial<Record<Level, number>>>({});

export function resetAudioView(): void {
  pending.value = {};
  draft.value = {};
}

export function musicStatus(a: ClientAudio): string {
  if (musicMuted(a)) return 'MUTED';
  if (a.masterSoundEnabled === false) return 'CLIENT MUTED';
  return pct(homeMusicVolume(a));
}

export function useClientAudio(doc: AudioDoc | null | undefined) {
  useEffect(() => void (pending.value = {}), [doc]);
  const a: ClientAudio = { ...doc?.data, ...pending.value };
  const view: ClientAudio = { ...a, ...draft.value };
  const save = (data: ClientAudio) => {
    pending.value = { ...pending.value, ...data };
    void saveClientAudio(doc, data);
  };
  const setMuted = (m: boolean) => save(m ? muteMusic(true) : { ...muteMusic(false), ...((a.musicVolume ?? 100) <= 0 ? { musicVolume: 50 } : {}) });
  return { a, view, save, setMuted, muted: musicMuted(a) };
}

export function AudioLevels({ doc, prefix = 'lobby' }: { doc: AudioDoc | null | undefined; prefix?: string }) {
  const { a, view, save, muted } = useClientAudio(doc);
  const level = (key: Level, name: string, desc: string, isMuted: boolean, mute: (m: boolean) => ClientAudio) => (
    <VolumeRow
      name={name}
      desc={desc}
      dataKey={`${prefix}-${key}`}
      muted={isMuted}
      value={(view[key] ?? 100) / 100}
      onMute={(m) => save(mute(m))}
      onInput={(v) => (draft.value = { ...draft.value, [key]: Math.round(v * 100) })}
      onChange={(v) => {
        const next = { ...draft.value };
        delete next[key];
        draft.value = next;
        save({ [key]: Math.round(v * 100) });
      }}
    />
  );
  return (
    <>
      {level('musicVolume', 'Music', 'Background music volume', muted, muteMusic)}
      {level('masterVolume', 'Client', 'Master volume of the whole client', a.masterSoundEnabled === false, (m) => ({ masterSoundEnabled: !m }))}
    </>
  );
}

export function MusicTool({ doc }: { doc: AudioDoc | null | undefined }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const { view, setMuted, muted } = useClientAudio(doc);
  const track = currentTrack();
  const yielding = spotifyOnAir();
  const song = spotifyTrack.value;
  const linked = spotifyLinked();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  return (
    <div class="ef-lobby-music" ref={box}>
      <div class="ef-tool" data-kind="music" data-muted={muted ? 'true' : undefined} data-open={open ? 'true' : undefined}>
        <button
          type="button"
          class="ef-mu-toggle"
          aria-pressed={muted}
          aria-label={muted ? 'Play background music' : 'Mute background music'}
          title={muted ? 'Play background music' : 'Mute background music'}
          onClick={() => setMuted(!muted)}
        >
          {muted ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9h4l5-4v14l-5-4H4z" />
              <path d="M16 9.5l5 5M21 9.5l-5 5" />
            </svg>
          ) : (
            <span class="ef-mu-eq" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          )}
        </button>
        <button type="button" class="ef-mu-open" aria-label="Background music" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span class="ef-tool-text">
            Music
            <small>{yielding && !muted ? 'SPOTIFY' : musicStatus(view)}</small>
          </span>
        </button>
      </div>
      <div class="ef-mu-panel" {...DIALOG} aria-label="Background music" hidden={!open} data-spotify={linked ? 'true' : undefined}>
        <div class="ef-mu-main">
        <p class="ef-wp-head">BACKGROUND MUSIC  //  ENDFIELD RADIO</p>
        <div class="ef-mu-track">
          <b>{track.title}</b>
          <small>{`${track.album} · ${track.artists}`}</small>
          <output class="ef-mu-out" data-key="lobby-output">
            {yielding ? 'PAUSED FOR SPOTIFY' : `OUTPUT ${pct(homeMusicVolume(view))}`}
          </output>
          <span class="ef-mu-skip">
            <button type="button" class="ef-deck-link" aria-label="Previous track" onClick={() => skip(-1)}>
              ‹ PREV
            </button>
            <button type="button" class="ef-deck-link" aria-label="Next track" onClick={() => skip(1)}>
              NEXT ›
            </button>
          </span>
        </div>
        <AudioLevels doc={doc} />
        <p class="ef-mu-note">More tracks and play modes in Field Ops › Radio. Drops to 20% while the client is in the background; stops for champ select and games.</p>
        </div>
        {linked ? (
          <div class="ef-mu-spotify">
            <p class="ef-wp-head">{`SPOTIFY  //  ${song?.playing ? 'PLAYING' : song ? 'PAUSED' : 'IDLE'}`}</p>
            <SpotifyNow />
            {open && spotifyCanControl.value ? <SpotifyBrowse /> : null}
          </div>
        ) : (
          <div class="ef-mu-spotify">
            <p class="ef-wp-head">SPOTIFY  //  NOT CONNECTED</p>
            <div class="ef-mu-connect">
              <small>Pick your playlists and search songs from here. Needs Spotify Premium.</small>
              <button
                type="button"
                class="ef-deck-link"
                onClick={() => {
                  setOpen(false);
                  setPrefs({ spotify: true });
                  opsRequest.value = 'radio';
                }}
              >
                CONNECT SPOTIFY ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
