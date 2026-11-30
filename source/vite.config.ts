import { resolve } from 'node:path';
import preact from '@preact/preset-vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

type Ctx = { getModuleInfo(id: string): { importedIds: readonly string[] } | null };
let reach: Set<string> | null = null;

function fromEntry(ctx: Ctx): Set<string> {
  if (reach) return reach;
  const entry = resolve('src/index.ts');
  const start = [entry, entry.replaceAll('\\', '/')].find((id) => ctx.getModuleInfo(id));
  const seen = new Set<string>();
  const walk = (id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    for (const dep of ctx.getModuleInfo(id)?.importedIds ?? []) walk(dep);
  };
  if (start) walk(start);
  return (reach = seen);
}

function areaOf(id: string): string | null {
  const path = id.replaceAll('\\', '/');
  if (path.includes('/node_modules/')) return 'vendor';
  const rel = /\/src\/(.+)$/.exec(path)?.[1];
  if (!rel) return null;
  if (rel === 'index.ts') return 'main';
  if (rel.startsWith('ui/styles.css') || rel.startsWith('ui/css/')) return 'styles';
  const lang = /^i18n\/(.+)\.json$/.exec(rel)?.[1];
  if (lang) return `i18n-${lang}`;
  const [top, sub] = rel.split('/');
  if (top === 'screens' && sub) return `screens-${sub}`;
  return top!.replace(/\.(tsx?|css)$/, '');
}

const ANNOTATION = /\/\* (?:[@#]__PURE__|@vite-ignore) \*\/ ?/g;

const noAnnotations: Plugin = {
  name: 'no-annotations',
  renderChunk: { order: 'post', handler: (code) => ({ code: code.replace(ANNOTATION, ''), map: null }) },
};

export default defineConfig({
  plugins: [preact(), noAnnotations],
  define: { __RLC_VERSION__: JSON.stringify(pkg.version) },
  build: {
    target: 'chrome108',
    outDir: 'dist/ReimaginedLC',
    emptyOutDir: true,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: () => 'index.js' },
    rolldownOptions: {
      preserveEntrySignatures: 'allow-extension',
      experimental: { attachDebugInfo: 'none' },
      output: {
        minify: false,
        comments: false,
        strictExecutionOrder: true,
        chunkFileNames: (chunk) => (chunk.name === 'src' ? 'main.js' : '[name].js'),
        codeSplitting: {
          groups: [{ debugName: 'areas', name: (id, ctx) => (fromEntry(ctx).has(id) ? areaOf(id) : null), includeDependenciesRecursively: false }],
        },
      },
    },
  },
  test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'], css: { include: [/endfield\/css\//] } },
});
