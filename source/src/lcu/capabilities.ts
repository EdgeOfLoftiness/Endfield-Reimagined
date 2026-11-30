import { signal } from '@preact/signals';

export const endpoints = signal<Set<string> | null>(null);

export function endpointName(method: string, path: string): string {
  const pascal = (s: string) => s.split(/[-_]/).filter(Boolean).map((w) => w[0]!.toUpperCase() + w.slice(1)).join('');
  const parts = path.split('?')[0]!.split('/').filter(Boolean).map((seg) => (/^\{.+\}$/.test(seg) ? `By${pascal(seg.slice(1, -1))}` : pascal(seg)));
  return pascal(method.toLowerCase()) + parts.join('');
}

export const supports = (method: string, path: string): boolean => endpoints.value?.has(endpointName(method, path)) ?? true;

let loading: Promise<void> | null = null;
export function loadEndpoints(fetcher: typeof fetch = (u, i) => fetch(u, i)): Promise<void> {
  loading ??= fetcher('/help', { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { functions?: Record<string, unknown> | Array<{ name: string }> } | null) => {
      const fns = j?.functions;
      const names = Array.isArray(fns) ? fns.map((f) => f.name) : fns ? Object.keys(fns) : [];
      if (names.length) endpoints.value = new Set(names);
      else loading = null;
    })
    .catch(() => {
      loading = null;
    });
  return loading;
}
