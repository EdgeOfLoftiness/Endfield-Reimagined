import type { ComponentType } from 'preact';
import type { Lcu } from './lcu';

export interface Tab {
  id: string;
  label: () => string;
  render: ComponentType<{ lcu: Lcu }>;
}

export interface Extension {
  settingsTabs?: Tab[];
  services?: Array<(lcu: Lcu) => void>;
}

const registry: Required<Extension> = {
  settingsTabs: [],
  services: [],
};

export function registerExtension(ext: Extension): void {
  registry.settingsTabs.push(...(ext.settingsTabs ?? []));
  registry.services.push(...(ext.services ?? []));
}

export const extensions = (): Readonly<typeof registry> => registry;

export function startServices(lcu: Lcu): void {
  for (const service of registry.services) {
    try {
      service(lcu);
    } catch (e) {
      console.error('[rlc] extension service failed', e);
    }
  }
}

export function clearExtensions(): void {
  for (const list of Object.values(registry)) list.length = 0;
}
