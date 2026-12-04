import { t, type TextKey } from '../../i18n';
import { cancelWatch, FINAL, leaveLobbyAndWatch, watchJob, type WatchStep } from './spectate';

const LINE: Record<WatchStep, TextKey> = {
  checking: 'watchChecking',
  waiting: 'watchWaiting',
  launching: 'watchLaunching',
  loading: 'watchLoading',
  delay: 'watchDelay',
  watching: 'watchWatching',
  ended: 'watchEnded',
  busy: 'watchBusy',
  lobby: 'watchLobby',
  already: 'watchAlready',
  closed: 'watchClosed',
  failed: 'watchFailed',
};

export function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
      <circle cx="12" cy="12" r="3.2" fill="currentColor" />
    </svg>
  );
}

export function SpectateNotice() {
  const job = watchJob.value;
  if (!job || job.step === 'delay') return null;
  const done = FINAL.has(job.step);
  const line = t(LINE[job.step]);
  return (
    <div class="rlc-watch" role="status" aria-live="polite" data-step={job.step}>
      <span class="rlc-watch-icon">
        <EyeIcon />
      </span>
      <span class="rlc-watch-text">
        <b>
          {t('spectate')} · {job.name}
        </b>
        <small>{job.step === 'waiting' && job.tries > 1 ? `${line} (${job.tries})` : line}</small>
      </span>
      {job.step === 'lobby' ? (
        <button type="button" class="rlc-watch-act" onClick={() => void leaveLobbyAndWatch()}>
          {t('watchLeaveLobby')}
        </button>
      ) : null}
      <button type="button" class="rlc-watch-x" aria-label={done ? t('close') : t('cancel')} title={done ? t('close') : t('cancel')} onClick={cancelWatch}>
        ✕
      </button>
    </div>
  );
}
