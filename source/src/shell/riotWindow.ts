export interface WindowSize {
  width: number;
  height: number;
  scale: number;
}

interface WindowManager {
  getValidWindowSizes?: () => Promise<unknown> | unknown;
}

export const FALLBACK_SIZES: WindowSize[] = [
  { width: 1024, height: 576, scale: 0.8 },
  { width: 1280, height: 720, scale: 1 },
  { width: 1600, height: 900, scale: 1.25 },
];

let manager: WindowManager | null = null;

export function setUikitApi(api: unknown): void {
  const get = (api as { getWindowManager?: () => WindowManager } | null)?.getWindowManager;
  if (typeof get !== 'function') return;
  try {
    manager = get.call(api) ?? null;
  } catch {
    manager = null;
  }
}

export function resetWindowManager(): void {
  manager = null;
}

const isSize = (s: unknown): s is WindowSize => !!s && [(s as WindowSize).width, (s as WindowSize).height, (s as WindowSize).scale].every((n) => typeof n === 'number' && Number.isFinite(n) && n > 0);

export async function windowSizes(): Promise<WindowSize[]> {
  try {
    const list = await manager?.getValidWindowSizes?.();
    const valid = Array.isArray(list) ? list.filter(isSize) : [];
    if (valid.length) return valid.map(({ width, height, scale }) => ({ width, height, scale })).sort((a, b) => a.scale - b.scale);
  } catch {
    return FALLBACK_SIZES;
  }
  return FALLBACK_SIZES;
}
