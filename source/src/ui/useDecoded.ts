import { useEffect, useState } from 'preact/hooks';

export function useDecoded(url: string | null | undefined): string | null {
  const [ready, setReady] = useState<string | null>(null);
  useEffect(() => {
    setReady(null);
    if (!url) return;
    let live = true;
    const img = new Image();
    img.src = url;
    const decode = typeof img.decode === 'function' ? img.decode() : Promise.resolve();
    decode.then(() => live && setReady(url)).catch(() => {});
    return () => void (live = false);
  }, [url]);
  return ready;
}
