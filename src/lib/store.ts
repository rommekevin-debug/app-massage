import { useSyncExternalStore } from 'react';
import type { ComposeParams } from '../data/composer';
import type { Audience } from '../data/types';

export type ThemePref = 'auto' | 'light' | 'dark';

export interface Prefs {
  onboarded: boolean;
  audience: Audience;
  favorites: string[];
  theme: ThemePref;
  vibrate: boolean;
  keepAwake: boolean;
  /** Nombre de fois où chaque massage a été suivi jusqu'au bout. */
  done: Record<string, number>;
  /** Derniers réglages du composeur (durée, zones, intensité, variante). */
  compose: ComposeParams | null;
}

const KEY = 'paume.prefs.v1';
const DEFAULTS: Prefs = { onboarded: false, audience: 'elle', favorites: [], theme: 'auto', vibrate: true, keepAwake: true, done: {}, compose: null };

function load(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const p = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Prefs>) };
    // Public qui n'existe plus (l'ancien « bébé ») : on revient au défaut.
    if (p.audience !== 'elle' && p.audience !== 'lui') p.audience = DEFAULTS.audience;
    return p;
  } catch {
    return DEFAULTS;
  }
}

let state: Prefs = typeof localStorage === 'undefined' ? DEFAULTS : load();
const listeners = new Set<() => void>();

export function setPrefs(patch: Partial<Prefs> | ((p: Prefs) => Partial<Prefs>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Stockage indisponible (navigation privée stricte) : les réglages restent en mémoire.
  }
  listeners.forEach((l) => l());
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export const toggleFavorite = (id: string) =>
  setPrefs((p) => ({ favorites: p.favorites.includes(id) ? p.favorites.filter((f) => f !== id) : [...p.favorites, id] }));

export const markDone = (id: string) => setPrefs((p) => ({ done: { ...p.done, [id]: (p.done[id] ?? 0) + 1 } }));
