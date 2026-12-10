import { useEffect, useRef, useState } from 'preact/hooks';
import type { Lcu } from '../../lcu';
import { prefs, setPrefs } from '../../shell/prefs';
import type { AudioDoc } from '../../shell/sound';
import { spotifyOnAir } from '../../plugins/spotify';
import { two } from '../format';
import { AudioLevels, musicStatus, useClientAudio } from '../lobby/MusicTool';
import { currentTrack, minutes, onAir, playlist, playTrack, RADIO_ARTIST, RADIO_MODES, radioClock, setTrackOn, skip } from '../radio';
import { SpotifyDeck } from './SpotifyDeck';
import { addFiles, AUDIO_FILES, libraryDurable, MAX_TRACK_BYTES, MAX_TRACK_SECONDS, MAX_USER_TRACKS, removeTrack, type AddResult, type Refusal } from '../radioLibrary';

export const RADIO_TICK_MS = 500;
const SHOWN_REFUSALS = 3;
const KEPT = 'They are kept on this PC and stay after a restart.';
const NOT_KEPT = "This client can't keep added tracks: they last until it closes.";

const WHY: Record<Refusal, string> = {
  type: 'not an audio file',
  size: `larger than ${Math.round(MAX_TRACK_BYTES / 1024 / 1024)} MB`,
  length: `longer than ${Math.round(MAX_TRACK_SECONDS / 60)} minutes`,
  unreadable: "the client can't play this format (use MP3, OGG, WAV, FLAC or WebM)",
  full: `the list is full (${MAX_USER_TRACKS} tracks of your own)`,
  save: 'could not be saved',
};

export function addReport(r: AddResult): string[] {
  const lines = r.added ? [`Added ${r.added} ${r.added === 1 ? 'track' : 'tracks'}.`] : [];
  for (const { name, why, detail } of r.refused.slice(0, SHOWN_REFUSALS)) lines.push(`${name}: ${WHY[why]}${detail ? ` (${detail})` : ''}.`);
  if (r.refused.length > SHOWN_REFUSALS) lines.push(`${r.refused.length - SHOWN_REFUSALS} more not added.`);
  return lines;
}
export function Radio({ lcu }: { lcu: Lcu }) {
  const doc = lcu.audioSettings.value.data as AudioDoc | null | undefined;
  const { view, muted, setMuted } = useClientAudio(doc);
  const track = currentTrack();
  const mode = prefs.value.radioMode;
  const [clock, setClock] = useState(radioClock.read());
  const list = playlist();
  const on = onAir();
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<string[]>([]);
  const durable = libraryDurable.value;

  const onPick = async (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    input.value = '';
    if (!files.length || busy) return;
    setBusy(true);
    setReport([]);
    try {
      setReport(addReport(await addFiles(files)));
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    setClock(radioClock.read());
    const id = setInterval(() => setClock(radioClock.read()), RADIO_TICK_MS);
    return () => clearInterval(id);
  }, [track.id]);

  const status = musicStatus(view);
  const yielding = spotifyOnAir();
  const live = !!clock && !muted && !yielding;
  const share = clock ? Math.min(1, clock.at / clock.duration) : 0;
  return (
    <div class="ef-ops-radio">
      <div class="ef-radio-side">
      <section class="ef-deck-card ef-radio-now" data-live={live ? 'true' : undefined}>
        <p class="ef-deck-head">
          <span>{`NOW PLAYING  //  ${live ? 'ON AIR' : muted ? 'MUTED' : yielding ? 'PAUSED FOR SPOTIFY' : 'STANDBY'}`}</span>
        </p>
        <div class="ef-radio-title">
          <span class="ef-mu-eq" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <div>
            <b>{track.title}</b>
            <small>{`${track.album} · ${track.artists}`}</small>
          </div>
        </div>
        <div class="ef-radio-progress">
          <span class="ef-deck-bar" aria-hidden="true">
            <i style={{ width: `${Math.round(share * 1000) / 10}%` }} />
          </span>
          <small>{clock ? `${minutes(clock.at)} / ${minutes(clock.duration)}` : `— / ${minutes(track.seconds)}`}</small>
        </div>
        <div class="ef-radio-controls">
          <button type="button" class="ef-deck-link" aria-label="Previous track" onClick={() => skip(-1)}>
            ‹ PREV
          </button>
          <button type="button" class="ef-deck-link" data-on={muted ? 'true' : undefined} aria-pressed={muted} onClick={() => setMuted(!muted)}>
            {muted ? 'UNMUTE' : 'MUTE'}
          </button>
          <button type="button" class="ef-deck-link" aria-label="Next track" onClick={() => skip(1)}>
            NEXT ›
          </button>
          <span class="ef-radio-modes" role="group" aria-label="Play mode">
            {RADIO_MODES.map(([m, label]) => (
              <button type="button" key={m} aria-pressed={m === mode} onClick={() => setPrefs({ radioMode: m })}>
                {label}
              </button>
            ))}
          </span>
        </div>
        <div class="ef-radio-levels">
          <AudioLevels doc={doc} prefix="radio" />
          <p class="ef-ops-note">{`Output ${status === 'MUTED' || status === 'CLIENT MUTED' ? status.toLowerCase() : status}. Plays on every screen, drops to 20% in the background and stops for champ select and games.`}</p>
        </div>
      </section>
      <SpotifyDeck />
      </div>
      <section class="ef-deck-card ef-radio-list">
        <p class="ef-deck-head">
          <span>{on.length === list.length ? `TRACKLIST  //  ${list.length} TRACKS` : `TRACKLIST  //  ${on.length} OF ${list.length} ON`}</span>
          <button type="button" class="ef-deck-link ef-radio-add" disabled={busy} onClick={() => picker.current?.click()}>
            {busy ? 'ADDING…' : '+ ADD MUSIC'}
          </button>
        </p>
        <input ref={picker} type="file" accept={AUDIO_FILES} multiple hidden aria-label="Add music files" onChange={(e) => void onPick(e.currentTarget)} />
        <ol>
          {list.map((t, i) => (
            <li key={t.id} data-user={t.user ? 'true' : undefined} data-off={on.includes(t) ? undefined : 'true'}>
              <input
                type="checkbox"
                class="ef-radio-mark"
                aria-label={`Play ${t.title}`}
                title={on.includes(t) ? (on.length === 1 ? 'At least one track stays on' : 'Leave this track out') : 'Play this track'}
                checked={on.includes(t)}
                disabled={on.length === 1 && on.includes(t)}
                onChange={(e) => setTrackOn(t.id, e.currentTarget.checked)}
              />
              <button type="button" class="ef-radio-row" aria-current={t.id === track.id ? 'true' : undefined} onClick={() => playTrack(t.id)}>
                <small>{two(i + 1)}</small>
                <span>
                  <b>{t.title}</b>
                  <em>{t.user ? `${t.album} · ${t.artists}` : t.album}</em>
                </span>
                <time>{t.seconds ? minutes(t.seconds) : '—'}</time>
              </button>
              {t.user ? (
                <button type="button" class="ef-radio-drop" aria-label={`Remove ${t.title}`} title="Remove from the list" onClick={() => void removeTrack(t.id)}>
                  ×
                </button>
              ) : null}
            </li>
          ))}
        </ol>
        <p class="ef-ops-note ef-radio-report" role="status">
          {report.length ? [...report, ...(durable ? [] : [NOT_KEPT])].join('\n') : `Only ticked tracks play. + ADD MUSIC puts your own audio files in the list. ${durable ? KEPT : NOT_KEPT}`}
        </p>
        <p class="ef-ops-note">{`Arknights: Endfield soundtrack by ${RADIO_ARTIST}.`}</p>
      </section>
    </div>
  );
}
