import { prefs } from './prefs';

export function saveError(error: unknown): void {
  try {
    sessionStorage.setItem('rlc:lastError', `${new Date().toISOString()} ${error instanceof Error ? error.stack : String(error)}`);
  } catch {
  }
}

export function lastError(): string | null {
  try {
    return sessionStorage.getItem('rlc:lastError');
  } catch {
    return null;
  }
}

export function errorReport(env: { phase: string | null; theme: string }): string {
  const p = prefs.value;
  const error = lastError();
  return [
    '### Endfield Reimagined report',
    `- Version: Endfield Reimagined (ReimaginedLC ${__RLC_VERSION__} base)`,
    `- Time: ${new Date().toISOString()}`,
    `- Game phase: ${env.phase ?? 'unknown'}`,
    `- Theme: ${env.theme}`,
    `- Language: ${p.locale}, lite: ${p.lite}, motion: ${p.motion}`,
    `- Plugins: ${[p.autoAccept && 'auto-accept', p.appearOffline && 'appear-offline', p.rose && 'rose', p.spotify && 'spotify'].filter(Boolean).join(', ') || 'none'}`,
    `- Browser: ${navigator.userAgent}`,
    '',
    '### Last error',
    '```',
    error ?? 'none recorded in this session',
    '```',
  ].join('\n');
}
