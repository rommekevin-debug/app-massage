import { useSyncExternalStore } from 'react';

/** Routage par le fragment d'URL (#/…) : fonctionne hors ligne et dans n'importe quel sous-dossier. */
export interface Route {
  path: string;
  parts: string[];
  query: URLSearchParams;
}

function parse(raw: string): Route {
  const [path, qs = ''] = (raw || '/').split('?');
  return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs) };
}

const read = (): Route => parse(location.hash.replace(/^#/, ''));

let current = read();
const listeners = new Set<() => void>();
window.addEventListener('hashchange', () => {
  current = read();
  listeners.forEach((l) => l());
});

export function useRoute(): Route {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
}

export function navigate(to: string, { replace = false } = {}) {
  const hash = `#${to}`;
  const depth = (history.state as { depth?: number } | null)?.depth ?? 0;
  try {
    if (replace) history.replaceState({ depth }, '', hash);
    else history.pushState({ depth: depth + 1 }, '', hash);
    current = read();
  } catch {
    // Historique indisponible (cadre isolé) : la navigation reste en mémoire.
    current = parse(to);
  }
  listeners.forEach((l) => l());
}

/** Retour arrière, ou vers `fallback` si l'application a été ouverte directement sur cette page. */
export function goBack(fallback = '/') {
  const depth = (history.state as { depth?: number } | null)?.depth ?? 0;
  if (depth > 0 && read().path === current.path) history.back();
  else navigate(fallback, { replace: true });
}
