import { useEffect, useState } from 'preact/hooks';
import { wallUrl } from '../walls';
import { dossier, type DossierData } from './data';
import { DossierPanels, Empty, Scan } from './Dossier';
import { profilePrefs } from './prefs';

type State = { kind: 'loading' } | { kind: 'empty' } | { kind: 'ready'; data: DossierData };

export function DossierBox({ puuid }: { puuid: string }) {
  const prefs = profilePrefs();
  const [state, setState] = useState<State>({ kind: puuid ? 'loading' : 'empty' });
  useEffect(() => {
    if (!puuid) {
      setState({ kind: 'empty' });
      return;
    }
    let live = true;
    setState({ kind: 'loading' });
    dossier(puuid, profilePrefs())
      .then((data) => live && setState({ kind: 'ready', data }))
      .catch((err: unknown) => {
        console.warn('[endfield] profile data', err);
        if (live) setState({ kind: 'empty' });
      });
    return () => void (live = false);
  }, [puuid, prefs.games, prefs.queue, prefs.opgg]);
  return (
    <div class="ef-dossier" data-state={state.kind}>
      {state.kind === 'loading' ? <Scan label="SCANNING FIELD DATA" /> : state.kind === 'empty' ? <Empty label="NO SIGNAL" /> : <DossierPanels data={state.data} queue={prefs.queue} />}
    </div>
  );
}

export interface ProfileLook {
  'data-ef-own'?: string;
  'data-ef-bg'?: string;
  'data-ef-callsign'?: string;
  'data-ef-noghost'?: string;
  'data-ef-nodata'?: string;
  style?: Record<string, string>;
}

export function profileLook(own: boolean): ProfileLook {
  const prefs = profilePrefs();
  const bg = own && prefs.bg ? `url("${wallUrl(prefs.bg)}")` : null;
  const callsign = own ? prefs.callsign.trim() : '';
  const style: Record<string, string> = {};
  if (bg) style['--ef-pf-bg'] = bg;
  if (callsign) style['--ef-callsign'] = JSON.stringify(callsign);
  return {
    'data-ef-own': own ? '' : undefined,
    'data-ef-bg': bg ? '' : undefined,
    'data-ef-callsign': callsign ? '' : undefined,
    'data-ef-noghost': prefs.ghost ? undefined : '',
    'data-ef-nodata': prefs.data ? undefined : '',
    style: Object.keys(style).length ? style : undefined,
  };
}
