import { useEffect, useRef, useState } from 'preact/hooks';
import { request } from '../../lcu/request';
import {
  connectSpotifyInBrowser,
  DEFAULT_REDIRECT,
  disconnectSpotify,
  finishSpotifyLogin,
  protectedAudio,
  setSpotifyClient,
  spotifyCanControl,
  spotifyConfig,
  spotifyControl,
  spotifyDevices,
  spotifyError,
  spotifyPlay,
  spotifyPlaylists,
  spotifySearch,
  spotifyTrack,
  spotifyTransfer,
  type PlayResult,
  type SpotifyDevice,
  type SpotifyPick,
} from '../../plugins/spotify';
import { VolumeRow } from '../../screens/settings/controls';
import { prefs, setPrefs } from '../../shell/prefs';

export const SPOTIFY_DASHBOARD = 'https://developer.spotify.com/dashboard';
export const CLIENT_ID = /^[0-9a-f]{32}$/i;
export const SEARCH_WAIT_MS = 400;

const PLAY_NOTE: Record<PlayResult, string> = {
  ok: '',
  'no-device': 'Spotify has nowhere to play: open the Spotify app on this PC or your phone and try again.',
  premium: 'Spotify refused: playing from here needs a Premium account.',
  failed: 'Spotify did not start that. Try again in a moment.',
};
const KIND: Record<SpotifyPick['kind'], string> = { track: 'SONG', playlist: 'PLAYLIST', album: 'ALBUM' };

const ABOUT = 'Pick playlists, search and control your Spotify from the client. The sound comes from the Spotify app (this PC, your phone or a speaker) and the Endfield radio pauses while it plays. Needs Spotify Premium, so there are no ads.';
const NO_IN_CLIENT = 'This client cannot play Spotify by itself: it lacks the protected-audio module Spotify requires, so the Spotify app does the playing.';
const MAYBE_IN_CLIENT = 'This client reports protected-audio support, but playing Spotify inside it is not built: the Spotify app does the playing.';
const STEPS = ['CREATE YOUR SPOTIFY APP', 'COPY THE CLIENT ID', 'LOG IN'] as const;

const openInBrowser = (url: string) => void request('POST', '/riotclient/open-url-in-browser', url).catch(() => {});

async function readClipboard(): Promise<string | null> {
  try {
    const text = await navigator.clipboard?.readText?.();
    return typeof text === 'string' ? text : null;
  } catch {
    return null;
  }
}

export function callbackOf(text: string, redirect: string = DEFAULT_REDIRECT): string | null {
  const raw = text.trim();
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `http://${raw}`);
    const r = new URL(redirect);
    return u.host === r.host && u.pathname === r.pathname && (u.searchParams.has('code') || u.searchParams.has('error')) ? u.href : null;
  } catch {
    return null;
  }
}

function Setup() {
  const saved = spotifyConfig.value.clientId ?? '';
  const [clientId, setClientId] = useState(saved);
  const [step, setStep] = useState(CLIENT_ID.test(saved) ? 2 : 0);
  const [pasted, setPasted] = useState('');
  const [note, setNote] = useState('');
  const [auto, setAuto] = useState(true);
  const busy = useRef(false);
  const waiting = useRef(false);
  const id = clientId.trim();
  const valid = CLIENT_ID.test(id);

  const takeId = (text: string, how: string): boolean => {
    const value = text.trim();
    if (!CLIENT_ID.test(value)) return false;
    if (value === spotifyConfig.peek().clientId) return true;
    setClientId(value);
    setSpotifyClient(value);
    setStep(2);
    setNote(how);
    return true;
  };
  const takeAddress = async (text: string): Promise<boolean> => {
    const href = callbackOf(text);
    if (!href || busy.current) return false;
    busy.current = true;
    waiting.current = false;
    const ok = await finishSpotifyLogin(href);
    busy.current = false;
    if (ok) setPasted('');
    else setNote('That address did not work. Press LOG IN WITH SPOTIFY again and copy the new address.');
    return ok;
  };
  const take = useRef({ takeId, takeAddress });
  take.current = { takeId, takeAddress };

  useEffect(() => {
    const offer = (text: string, how: string) => {
      if (take.current.takeId(text, how)) return;
      if (waiting.current) void take.current.takeAddress(text);
    };
    const onFocus = () =>
      void readClipboard().then((text) => {
        setAuto(text !== null);
        if (text) offer(text, 'Client ID picked up from your clipboard.');
      });
    const onPaste = (e: ClipboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      waiting.current = true;
      offer(e.clipboardData?.getData('text') ?? '', '');
    };
    onFocus();
    window.addEventListener('focus', onFocus);
    document.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('paste', onPaste);
    };
  }, []);

  const copy = () =>
    void navigator.clipboard?.writeText(DEFAULT_REDIRECT).then(
      () => setNote('Address copied: paste it under Redirect URIs.'),
      () => setNote('Could not copy: select the address and copy it by hand.'),
    );
  const login = () => {
    setSpotifyClient(id);
    waiting.current = true;
    void connectSpotifyInBrowser();
    setNote(auto ? 'Waiting for you to accept in the browser and copy the address it ends on.' : 'Accept in the browser, copy the address it ends on and paste it here.');
  };
  const back = auto ? 'come back to the client: it is picked up by itself.' : 'press Ctrl+V on this screen.';

  const body = [
    <>
      <span>Press OPEN DASHBOARD, sign in with your Premium account and choose Create app. Name and description: anything you like. Under Redirect URIs paste the address below and press Add. Tick Web API if it asks, accept the terms and press Save.</span>
      <span class="ef-sp-line">
        <code data-key="spotify-redirect">{DEFAULT_REDIRECT}</code>
        <button type="button" class="ef-deck-link" onClick={copy}>
          COPY
        </button>
      </span>
      <span class="ef-sp-line">
        <button type="button" class="ef-deck-link" data-main="true" onClick={() => openInBrowser(SPOTIFY_DASHBOARD)}>
          OPEN DASHBOARD
        </button>
        <button type="button" class="ef-deck-link" onClick={() => setStep(1)}>
          APP CREATED ›
        </button>
      </span>
    </>,
    <>
      <span>{`On your app's page in the dashboard, copy the Client ID and ${back}`}</span>
      <input
        class="rlc-input"
        value={clientId}
        spellcheck={false}
        placeholder="…or paste the Client ID here"
        aria-label="Spotify Client ID"
        onInput={(e) => {
          setClientId(e.currentTarget.value);
          takeId(e.currentTarget.value, '');
        }}
      />
      {id && !valid ? <small>A Client ID is 32 letters and digits.</small> : null}
    </>,
    <>
      <span>{`Press the button and accept in your browser. It ends on a page that cannot load: that is expected. Copy that page's address (Ctrl+L, then Ctrl+C) and ${back}`}</span>
      <button type="button" class="ef-deck-link" data-main="true" disabled={!valid} onClick={login}>
        LOG IN WITH SPOTIFY
      </button>
      <input
        class="rlc-input"
        value={pasted}
        spellcheck={false}
        placeholder="…or paste the address here"
        aria-label="Address the browser ended on"
        onInput={(e) => {
          setPasted(e.currentTarget.value);
          void takeAddress(e.currentTarget.value);
        }}
      />
    </>,
  ];

  return (
    <>
      <ol class="ef-sp-steps">
        {STEPS.map((title, i) => (
          <li key={title} data-state={i === step ? 'current' : i < step ? 'done' : 'todo'}>
            <button type="button" class="ef-sp-step" aria-expanded={i === step} onClick={() => setStep(i)}>
              {title}
            </button>
            {i === step ? body[i] : null}
          </li>
        ))}
      </ol>
      {note ? (
        <p class="ef-ops-note" role="status">
          {note}
        </p>
      ) : null}
      {spotifyError.value ? <p class="ef-ops-note ef-sp-error" role="alert">{`Spotify refused the connection (${spotifyError.value}).`}</p> : null}
    </>
  );
}

export const spotifyLinked = (): boolean => prefs.value.spotify && !!spotifyConfig.value.refresh;

export function SpotifyNow() {
  const tr = spotifyTrack.value;
  const can = spotifyCanControl.value;
  const [note, setNote] = useState('');
  const toggle = () => {
    setNote('');
    if (tr?.playing) return void spotifyControl('pause');
    void spotifyPlay().then((r) => setNote(PLAY_NOTE[r]));
  };
  return (
    <div class="ef-sp-now" data-live={tr?.playing ? 'true' : undefined}>
      {tr?.art ? <img src={tr.art} alt="" /> : null}
      <span class="ef-sp-song">
        {tr ? (
          <>
            <b title={tr.name}>{tr.name}</b>
            <small>{[tr.artists, tr.album].filter(Boolean).join(' · ')}</small>
            {tr.device ? <small class="ef-sp-on">{`ON ${tr.device.toUpperCase()}`}</small> : null}
          </>
        ) : (
          <small>Nothing is playing. Press PLAY or pick something below; the Spotify app has to be open on this PC, your phone or a speaker.</small>
        )}
      </span>
      <span class="ef-sp-keys">
        <button type="button" class="ef-deck-link" aria-label="Previous Spotify track" disabled={!tr || !can} onClick={() => void spotifyControl('previous')}>
          ‹ PREV
        </button>
        <button type="button" class="ef-deck-link" data-main="true" aria-label={tr?.playing ? 'Pause Spotify' : 'Play Spotify'} disabled={!can} onClick={toggle}>
          {tr?.playing ? 'PAUSE' : 'PLAY'}
        </button>
        <button type="button" class="ef-deck-link" aria-label="Next Spotify track" disabled={!tr || !can} onClick={() => void spotifyControl('next')}>
          NEXT ›
        </button>
      </span>
      {note ? (
        <small class="ef-sp-warn" role="status">
          {note}
        </small>
      ) : null}
    </div>
  );
}

export function SpotifyBrowse() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<SpotifyPick[] | null | undefined>(undefined);
  const [note, setNote] = useState('');
  const query = q.trim();
  const searching = query.length >= 2;
  const wanted = searching ? query : '';
  useEffect(() => {
    let live = true;
    setRows(undefined);
    const id = setTimeout(() => void (wanted ? spotifySearch(wanted) : spotifyPlaylists()).then((r) => live && setRows(r)), wanted ? SEARCH_WAIT_MS : 0);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [wanted]);
  const play = (pick: SpotifyPick) => {
    setNote('');
    void spotifyPlay(pick.uri).then((r) => setNote(r === 'ok' ? `Playing ${pick.name}.` : PLAY_NOTE[r]));
  };
  const empty = rows === undefined ? 'Loading…' : rows === null ? 'Spotify did not answer. If it keeps failing, press DISCONNECT and log in again.' : rows.length ? '' : searching ? 'Nothing found.' : 'Your account has no playlists yet: search above.';
  return (
    <div class="ef-sp-browse">
      <p class="ef-sp-sub">{searching ? 'PLAY FROM HERE  //  SEARCH' : 'PLAY FROM HERE  //  YOUR PLAYLISTS'}</p>
      <input class="rlc-input" type="search" value={q} spellcheck={false} placeholder="Search a song, album or playlist" aria-label="Search Spotify" onInput={(e) => setQ(e.currentTarget.value)} />
      {empty ? (
        <p class="ef-ops-note">{empty}</p>
      ) : (
        <ul class="ef-sp-picks">
          {rows!.map((pick) => (
            <li key={pick.uri}>
              <button type="button" title={`Play ${pick.name}`} onClick={() => play(pick)}>
                {pick.art ? <img src={pick.art} alt="" loading="lazy" /> : <i aria-hidden="true" />}
                <span>
                  <b>{pick.name}</b>
                  <small>{[KIND[pick.kind], pick.sub].filter(Boolean).join(' · ')}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {note ? (
        <p class="ef-ops-note" role="status">
          {note}
        </p>
      ) : null}
    </div>
  );
}

function Remote() {
  const tr = spotifyTrack.value;
  const can = spotifyCanControl.value;
  const status = prefs.value.spotifyStatus;
  const [devices, setDevices] = useState<SpotifyDevice[] | null>(null);
  const showDevices = () => {
    if (devices) return setDevices(null);
    void spotifyDevices().then(setDevices);
  };
  const move = (d: SpotifyDevice) => {
    setDevices(null);
    void spotifyTransfer(d.id);
  };
  return (
    <>
      <SpotifyNow />
      <div class="ef-radio-controls">
        <button type="button" class="ef-deck-link" data-on={tr?.shuffle ? 'true' : undefined} aria-pressed={!!tr?.shuffle} disabled={!tr || !can} onClick={() => void spotifyControl('shuffle', tr?.shuffle ? 0 : 1)}>
          SHUFFLE
        </button>
        <button type="button" class="ef-deck-link" aria-expanded={!!devices} disabled={!can} onClick={showDevices}>
          DEVICES
        </button>
        <button type="button" class="ef-deck-link" data-on={status ? 'true' : undefined} aria-pressed={status} title="Friends see the current song in your status message" onClick={() => setPrefs({ spotifyStatus: !status })}>
          SONG AS CHAT STATUS
        </button>
        <button type="button" class="ef-deck-link ef-sp-out" onClick={disconnectSpotify}>
          DISCONNECT
        </button>
      </div>
      {devices ? (
        <div class="ef-radio-controls ef-sp-devices">
          {devices.length ? (
            devices.map((d) => (
              <button key={d.id} type="button" class="ef-deck-link" data-on={d.active ? 'true' : undefined} aria-pressed={d.active} title={`Play on ${d.name}`} onClick={() => move(d)}>
                {d.name.toUpperCase()}
              </button>
            ))
          ) : (
            <p class="ef-ops-note">Spotify sees no device: open the Spotify app on this PC or your phone.</p>
          )}
        </div>
      ) : null}
      {tr && tr.volume !== null ? (
        <VolumeRow
          name="Spotify"
          desc={tr.device ? `Volume on ${tr.device}` : 'Volume of the Spotify device'}
          dataKey="spotify-volume"
          muted={tr.volume === 0}
          value={tr.volume}
          max={100}
          onMute={(m) => {
            if (m) void spotifyControl('volume', 0);
            else if (spotifyTrack.peek()?.volume === 0) void spotifyControl('volume', 50);
          }}
          onChange={(v) => void spotifyControl('volume', v)}
        />
      ) : null}
      {can ? <SpotifyBrowse /> : <p class="ef-ops-note">Spotify refused the controls: they only work on Premium accounts.</p>}
    </>
  );
}

export function SpotifyDeck() {
  const on = prefs.value.spotify;
  const connected = !!spotifyConfig.value.refresh;
  const [inClient, setInClient] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    void protectedAudio().then((v) => live && setInClient(v));
    return () => {
      live = false;
    };
  }, []);
  return (
    <section class="ef-deck-card ef-radio-spotify" data-on={on ? 'true' : undefined}>
      <p class="ef-deck-head">
        <span>{`SPOTIFY  //  ${!on ? 'OFF' : connected ? 'CONNECTED' : 'NOT CONNECTED'}`}</span>
        <button type="button" class="ef-deck-link" aria-pressed={on} aria-label="Spotify remote" onClick={() => setPrefs({ spotify: !on })}>
          {on ? 'TURN OFF' : 'CONNECT SPOTIFY'}
        </button>
      </p>
      <p class="ef-ops-note">{ABOUT}</p>
      {on ? connected ? <Remote /> : <Setup /> : null}
      {on && inClient !== null ? <p class="ef-ops-note ef-sp-probe">{inClient ? MAYBE_IN_CLIENT : NO_IN_CLIENT}</p> : null}
    </section>
  );
}
