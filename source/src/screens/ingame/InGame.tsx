import { t, type TextKey } from '../../i18n';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import { Loader } from '../../ui/Loader';
import { useAction } from '../../ui/useAction';
import { cancelWatch } from '../social/spectate';

const TEXT: Record<string, TextKey> = {
  GameStart: 'gameStarting',
  InProgress: 'gameInProgress',
  Reconnect: 'gameReconnect',
  WaitingForStats: 'gameWaitingStats',
  FailedToLaunch: 'gameFailedLaunch',
};
const WATCH_TEXT: Record<string, TextKey> = {
  GameStart: 'specLoadingGame',
  InProgress: 'specInProgress',
  Reconnect: 'specReconnect',
  WaitingForStats: 'gameWaitingStats',
};
const LOADING = new Set(['GameStart', 'WaitingForStats']);

export function isSpectating(lcu: Lcu): boolean {
  if (lcu.spectating.value.data === true) return true;
  const client = lcu.gameflowSession.value.data?.gameClient;
  return !!client?.observerServerIp && !client.serverIp;
}

export function InGame({ lcu }: { lcu: Lcu }) {
  const phase = lcu.gameflowPhase.value.data ?? '';
  const session = lcu.gameflowSession.value.data;
  const watching = phase !== 'FailedToLaunch' && isSpectating(lcu);
  const reconnect = useAction(() => request('POST', '/lol-gameflow/v1/reconnect'));
  const quit = useAction(() => {
    cancelWatch();
    return request('POST', '/lol-gameflow/v1/spectate/quit');
  });
  const back = useAction(() => request('POST', '/lol-gameflow/v1/ack-failed-to-launch'));
  const where = [session?.map?.name, session?.gameData?.queue?.description].filter(Boolean).join(' · ');
  const key = (watching ? WATCH_TEXT[phase] : TEXT[phase]) ?? (watching ? 'specInProgress' : 'gameInProgress');
  return (
    <section class="rlc-ingame" data-spectating={watching ? 'true' : undefined}>
      {LOADING.has(phase) ? <Loader label={t(key)} /> : <h2>{t(key)}</h2>}
      {where ? <p class="rlc-muted">{where}</p> : null}
      {phase === 'FailedToLaunch' ? <p class="rlc-muted">{t('gameFailedLaunchHint')}</p> : null}
      {phase === 'Reconnect' || watching || phase === 'FailedToLaunch' ? (
        <div class="rlc-ingame-actions">
          {phase === 'Reconnect' ? (
            <button type="button" class="rlc-button" data-variant="primary" disabled={reconnect.pending} onClick={() => reconnect.run()}>
              {t('reconnect')}
            </button>
          ) : null}
          {watching ? (
            <button type="button" class="rlc-button" disabled={quit.pending} onClick={() => quit.run()}>
              {t('specQuit')}
            </button>
          ) : null}
          {phase === 'FailedToLaunch' ? (
            <button type="button" class="rlc-button" data-variant="primary" disabled={back.pending} onClick={() => back.run()}>
              {t('back')}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
