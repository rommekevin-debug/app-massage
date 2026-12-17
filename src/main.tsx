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
    .then(({ registerSW }) => registerSW({ immediate: true }))
    .catch(() => {});
}
