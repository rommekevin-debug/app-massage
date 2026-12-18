import { navigate } from '../lib/router';
import { Icon, type IconName } from './Icon';

const TABS: { path: string; label: string; icon: IconName }[] = [
  { path: '/', label: 'Accueil', icon: 'home' },
  { path: '/massages', label: 'Massages', icon: 'grid' },
  { path: '/composer', label: 'Composer', icon: 'sparkle' },
  { path: '/favoris', label: 'Favoris', icon: 'heart' },
  { path: '/reglages', label: 'Réglages', icon: 'sliders' },
];

export function TabBar({ current }: { current: string }) {
  return (
    <nav className="tabbar" aria-label="Navigation principale">
      {TABS.map((t) => {
        const on = t.path === current;
        return (
          <button
            key={t.path}
            type="button"
            className={`tab${on ? ' on' : ''}`}
            aria-current={on ? 'page' : undefined}
            onClick={() => !on && navigate(t.path, { replace: true })}
          >
            <Icon name={t.icon} size={23} filled={on && t.icon === 'heart'} />
            {t.label}
          </button>
        );
      })}
    </nav>
  );
}
