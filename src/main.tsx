import '@fontsource-variable/outfit';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { preloadHands } from './player/Hand';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

preloadHands();

// Mode hors ligne : le service worker n'est enregistré qu'en production, et jamais dans un cadre intégré.
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.self === window.top) {
  import('virtual:pwa-register')
    .then(({ registerSW }) =>
      registerSW({
        immediate: true,
        // Une appli installée reste souvent ouverte en arrière-plan : on cherche une nouvelle version à chaque retour
        // dans l'appli et toutes les heures. Si elle existe, elle s'installe et la page se recharge toute seule
        // (sauf pendant un massage, pour ne pas couper le lecteur : ce sera au retour suivant).
        onRegisteredSW(_url, reg) {
          if (!reg) return;
          const check = () => {
            if (navigator.onLine && !location.hash.startsWith('#/lecteur')) reg.update().catch(() => {});
          };
          document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && check());
          setInterval(check, 60 * 60 * 1000);
        },
      }),
    )
    .catch(() => {});
}
