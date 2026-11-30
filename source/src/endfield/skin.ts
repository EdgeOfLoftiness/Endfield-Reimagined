import { asset } from './assets';

const parts = import.meta.glob('./css/*.css', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export const SKIN_SCOPE = '#rlc-root[data-theme="endfield-nocturno"]';
const LOCAL_URL = /url\((['"]?)((?:fonts|img)\/[^'")]+)\1\)/g;

export function skinCss(resolve: (path: string) => string = asset): string {
  return (
    Object.keys(parts)
      .sort()
      .map((key) =>
        parts[key]!.replace(/\$R\b/g, SKIN_SCOPE)
          .replace(LOCAL_URL, (_, quote: string, path: string) => `url(${quote}${resolve(path)}${quote})`)
          .trim(),
      )
      .join('\n\n') + '\n'
  );
}

export function mountSkin(doc: Document = document): HTMLStyleElement {
  let style = doc.getElementById('ef-skin') as HTMLStyleElement | null;
  if (!style) {
    style = doc.createElement('style');
    style.id = 'ef-skin';
    style.textContent = skinCss();
  }
  doc.head.append(style);
  return style;
}
