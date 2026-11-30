import { signal } from '@preact/signals';
import { t } from '../i18n';
import { loadPrefs } from './prefs';
import { readSetting, writeSetting } from './storage';

export const enabled = signal(false);
export const shown = signal(false);
export const hideRiot = signal(true);

export function syncLayer(): void {
  enabled.value = loadPrefs().openOnStart ?? readSetting<unknown>('rlc.enabled', true) === true;
  hideRiot.value = readSetting<unknown>('rlc.hideRiot', true) !== false;
}

export function setEnabled(value: boolean): void {
  enabled.value = value;
  writeSetting('rlc.enabled', value);
  window.Toast?.success(value ? t('layerOn') : t('layerOff'));
}

export const toggleEnabled = (): void => setEnabled(!enabled.value);
