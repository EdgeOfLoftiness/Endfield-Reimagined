import type { ComponentType, JSX } from 'preact';
import { t } from '../i18n';
import { Loader } from '../ui/Loader';
import { useEffect, useState } from 'preact/hooks';
import { canReload, reloadClient } from './reload';

export function lazyView<P extends object>(load: () => Promise<ComponentType<P>>) {
  let Loaded: ComponentType<P> | null = null;
  let pending: Promise<void> | null = null;
  const preload = () =>
    (pending ??= load().then(
      (c) => void (Loaded = c),
      (e) => {
        pending = null;
        throw e;
      },
    ));
  function Lazy(props: P): JSX.Element {
    const [failed, setFailed] = useState<unknown>(null);
    const [, setReady] = useState(false);
    useEffect(() => {
      if (!Loaded) preload().then(() => setReady(true), setFailed);
    }, []);
    if (failed)
      return (
        <div class="rlc-lazy" data-failed="true">
          <p>{t('lazyFailed')}</p>
          <button type="button" class="rlc-button" data-variant="primary" disabled={!canReload.value} title={canReload.value ? undefined : t('reloadLater')} onClick={() => reloadClient()}>
            {t('mkReload')}
          </button>
        </div>
      );
    return Loaded ? <Loaded {...props} /> : <div class="rlc-lazy" aria-busy="true"><Loader /></div>;
  }
  return Object.assign(Lazy, { preload });
}

export function idle(fn: () => unknown) {
  const run = () => void Promise.resolve().then(fn).catch(() => {});
  if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 3000 });
  else setTimeout(run, 200);
}
