import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n';
import { prefs, setPrefs } from '../shell/prefs';
import { Row, Switch } from '../screens/settings/controls';
import { spotifyCanControl, spotifyConfig, spotifyControl, spotifyTrack } from './spotify';

const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const Svg = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">
    <path d={d} />
  </svg>
);
const PLAY = 'M8 5v14l11-7z';
const PAUSE = 'M6 5h4v14H6zM14 5h4v14h-4z';
const NEXT = 'M6 6l8.5 6L6 18zM16 6h2v12h-2z';
const PREV = 'M18 6l-8.5 6 8.5 6zM6 6h2v12H6z';

export function SpotifyWidget() {
  const tr = spotifyTrack.value;
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!open || !tr?.playing) return;
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [open, tr?.playing]);
  if (!prefs.value.spotify || !tr) return null;
  const can = spotifyCanControl.value;
  const pos = Math.min(tr.durationMs, tr.progressMs + (tr.playing ? Date.now() - tr.at : 0));
  const hint = can ? undefined : t('spPremium');
  const ctl = (label: string, d: string, run: () => void) => (
    <button type="button" class="rlc-sp-btn" aria-label={label} title={hint ?? label} disabled={!can} onClick={run}>
      <Svg d={d} />
    </button>
  );
  return (
    <div class="rlc-sp-zone" data-open={open ? 'true' : undefined}>
      <div class="rlc-sp" aria-label={t('spNowPlaying')} role="group">
        <button type="button" class="rlc-sp-art" aria-expanded={open} aria-label={t('spMore')} onClick={() => setOpen(!open)}>
          {tr.art ? <img src={tr.art} alt="" /> : null}
        </button>
        <div class="rlc-sp-text">
          <b title={tr.name}>{tr.name}</b>
          <span title={tr.album}>{tr.artists}</span>
        </div>
        <div class="rlc-sp-ctl">
          {ctl(t('spPrev'), PREV, () => void spotifyControl('previous'))}
          {ctl(tr.playing ? t('spPause') : t('spPlay'), tr.playing ? PAUSE : PLAY, () => void spotifyControl(tr.playing ? 'pause' : 'play'))}
          {ctl(t('spNext'), NEXT, () => void spotifyControl('next'))}
        </div>
        {open ? (
          <div class="rlc-sp-more">
            <label class="rlc-sp-range">
              <span>{mmss(pos)}</span>
              <input type="range" aria-label={t('spSeek')} min={0} max={tr.durationMs || 1} step={1000} value={pos} disabled={!can} onChange={(e) => void spotifyControl('seek', Number(e.currentTarget.value))} />
              <span>{mmss(tr.durationMs)}</span>
            </label>
            {tr.volume !== null ? (
              <label class="rlc-sp-range">
                <span>{t('spVolume')}</span>
                <input type="range" aria-label={t('spVolume')} min={0} max={100} step={1} value={tr.volume} disabled={!can} onChange={(e) => void spotifyControl('volume', Number(e.currentTarget.value))} />
                <span>{`${tr.volume}%`}</span>
              </label>
            ) : null}
            {hint ? <p class="rlc-sp-hint">{hint}</p> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function SpotifySettings() {
  const p = prefs.value;
  return (
    <>
      <Row name={t('spName')} desc={t('spDesc')}>
        <Switch label={t('spName')} checked={p.spotify} onChange={(spotify) => setPrefs({ spotify })} />
      </Row>
      {p.spotify ? (
        <p class="rlc-sp-hint" role="status">
          {spotifyConfig.value.refresh ? t('spConnected') : t('spSetupWhere')}
        </p>
      ) : null}
      {p.spotify ? (
        <Row name={t('spStatus')} desc={t('spStatusDesc')}>
          <Switch label={t('spStatus')} checked={p.spotifyStatus} onChange={(spotifyStatus) => setPrefs({ spotifyStatus })} />
        </Row>
      ) : null}
    </>
  );
}