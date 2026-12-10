interface BehaviorApps {
  showCommunicationsAgreementModal(): unknown;
}

let apps: BehaviorApps | null = null;

export function setVoiceAgreementApi(api: unknown): void {
  const get = (api as { getApi_SharedPlayerBehaviorApps?: () => unknown } | null)?.getApi_SharedPlayerBehaviorApps;
  const found = typeof get === 'function' ? (get.call(api) as BehaviorApps | null) : null;
  apps = found && typeof found.showCommunicationsAgreementModal === 'function' ? found : null;
}

export function openVoiceAgreement(): boolean {
  if (!apps) return false;
  try {
    apps.showCommunicationsAgreementModal();
    return true;
  } catch (e) {
    console.error('[rlc] voice agreement', e);
    return false;
  }
}
