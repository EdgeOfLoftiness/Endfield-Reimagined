import { t } from '../../i18n';

export const humanizePhase = (phase: string) => {
  const words = phase.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export function Unknown({ phase }: { phase: string }) {
  return (
    <section class="rlc-unknown">
      <p class="rlc-muted">{t('unknownPhase')}</p>
      <h2>{humanizePhase(phase)}</h2>
      <p class="rlc-muted">{t('unknownPhaseHint')}</p>
    </section>
  );
}
