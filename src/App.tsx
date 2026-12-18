import type { ReactNode } from 'react';
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { Icon } from './components/Icon';
import { TabBar } from './components/TabBar';
import { COMPOSE_ID, compose } from './data/composer';
import { massageById } from './data/massages';
import { navigate, useRoute } from './lib/router';
import { usePrefs } from './lib/store';
import { Catalog } from './screens/Catalog';
import { Composer } from './screens/Composer';
import { Detail } from './screens/Detail';
import { Favorites } from './screens/Favorites';
import { Home } from './screens/Home';
import { Onboarding } from './screens/Onboarding';
import { Player } from './screens/Player';
import { Safety } from './screens/Safety';
import { Settings } from './screens/Settings';

const darkQuery = typeof matchMedia === 'undefined' ? null : matchMedia('(prefers-color-scheme: dark)');
const useSystemDark = () =>
  useSyncExternalStore(
    (l) => {
      darkQuery?.addEventListener('change', l);
      return () => darkQuery?.removeEventListener('change', l);
    },
    () => darkQuery?.matches ?? false,
  );

function useTheme() {
  const { theme } = usePrefs();
  const systemDark = useSystemDark();
  const dark = theme === 'dark' || (theme === 'auto' && systemDark);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#14161A' : '#F0E5DB'));
  }, [dark]);
}

function NotFound() {
  return (
    <main className="screen">
      <div className="card empty" style={{ marginTop: 40 }}>
        <span className="ico">
          <Icon name="search" size={28} />
        </span>
        <p className="title-md">Page introuvable</p>
        <button type="button" className="btn" onClick={() => navigate('/', { replace: true })}>
          Retour à l’accueil
        </button>
      </div>
    </main>
  );
}

const TAB_PATHS = ['/', '/massages', '/composer', '/favoris', '/reglages'];

export function App() {
  useTheme();
  const { onboarded, compose: composeParams } = usePrefs();
  const { path, parts } = useRoute();
  // Massage composé : recalculé seulement quand ses réglages changent (même variante, même massage).
  const composed = useMemo(() => (composeParams ? compose(composeParams)?.massage : undefined), [composeParams]);

  if (!onboarded) {
    return (
      <div className="app">
        <Onboarding />
      </div>
    );
  }

  let screen: ReactNode;
  const m = parts[1] ? massageById(parts[1]) : undefined;
  if (path === '/') screen = <Home />;
  else if (path === '/massages') screen = <Catalog />;
  else if (path === '/composer') screen = <Composer />;
  else if (path === '/favoris') screen = <Favorites />;
  else if (path === '/reglages') screen = <Settings />;
  else if (path === '/securite') screen = <Safety />;
  else if (parts[0] === 'massage' && m) screen = <Detail key={m.id} m={m} />;
  else if (parts[0] === 'lecteur' && parts[1] === COMPOSE_ID && composed) screen = <Player key={`${composed.id}-${composeParams?.seed}`} m={composed} back="/composer" backLabel="Retour au composeur" />;
  else if (parts[0] === 'lecteur' && m) screen = <Player key={m.id} m={m} />;
  else screen = <NotFound />;

  const tab = TAB_PATHS.includes(path) ? path : null;

  return (
    <div className="app" key={tab ?? path}>
      {screen}
      {tab && <TabBar current={tab} />}
    </div>
  );
}
