import { useEffect, useState } from 'preact/hooks';
import type { Lcu } from '../../lcu';
import { prefs, setPrefs } from '../../shell/prefs';
import type { AudioDoc } from '../../shell/sound';
import { two } from '../format';
import { AudioLevels, musicStatus, useClientAudio } from '../lobby/MusicTool';
import { currentTrack, minutes, playTrack, RADIO_ARTIST, RADIO_MODES, radioClock, skip, TRACKS } from '../radio';

export const RADIO_TICK_MS = 500;

export function Radio({ lcu }: { lcu: Lcu }) {
  const doc = lcu.audioSettings.value.data as AudioDoc | null | undefined;
  const { view, muted, setMuted } = useClientAudio(doc);
  const track = currentTrack();
  const mode = prefs.value.radioMode;
  const [clock, setClock] = useState(radioClock.read());

  useEffect(() => {
    setClock(radioClock.read());
    const id = setInterval(() => setClock(radioClock.read()), RADIO_TICK_MS);
    return () => clearInterval(id);
  }, [track.id]);

  const status = musicStatus(view);
  const live = !!clock && !muted;
  const share = clock ? Math.min(1, clock.at / clock.duration) : 0;
  return (
    <div class="ef-ops-radio">
      <section class="ef-deck-card ef-radio-now" data-live={live ? 'true' : undefined}>
        <p class="ef-deck-head">
          <span>{`NOW PLAYING  //  ${live ? 'ON AIR' : muted ? 'MUTED' : 'STANDBY'}`}</span>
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
      <section class="ef-deck-card ef-radio-list">
        <p class="ef-deck-head">
          <span>{`TRACKLIST  //  ${TRACKS.length} TRACKS`}</span>
        </p>
        <ol>
          {TRACKS.map((t, i) => (
            <li key={t.id}>
              <button type="button" aria-current={t.id === track.id ? 'true' : undefined} onClick={() => playTrack(t.id)}>
                <small>{two(i + 1)}</small>
                <span>
                  <b>{t.title}</b>
                  <em>{t.album}</em>
                </span>
                <time>{minutes(t.seconds)}</time>
              </button>
            </li>
          ))}
        </ol>
        <p class="ef-ops-note">{`Arknights: Endfield soundtrack by ${RADIO_ARTIST}.`}</p>
      </section>
    </div>
  );
}
