import type { ReactNode } from 'react';
import { AppName, Icon, Logo, type IconName } from '../components/Icon';
import { Segmented, Switch } from '../components/ui';
import { navigate } from '../lib/router';
import { setPrefs, usePrefs, type ThemePref } from '../lib/store';

const THEMES: { id: ThemePref; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'light', label: 'Clair' },
  { id: 'dark', label: 'Sombre' },
];

function Row({ icon, title, sub, children, onClick }: { icon: IconName; title: string; sub?: string; children?: ReactNode; onClick?: () => void }) {
  const body = (
    <>
      <span className="ico">
        <Icon name={icon} size={19} />
      </span>
      <span className="grow">
        <span style={{ display: 'block', fontWeight: 600 }}>{title}</span>
        {sub && <span className="sub">{sub}</span>}
      </span>
      {children}
    </>
  );
  return onClick ? (
    <button type="button" className="list-row" onClick={onClick}>
      {body}
      <Icon name="chevron" size={18} className="faint" />
    </button>
  ) : (
    <div className="list-row">{body}</div>
  );
}

export function Settings() {
  const prefs = usePrefs();
  return (
    <main className="screen narrow">
      <div className="stack">
        <header>
          <p className="eyebrow">Préférences</p>
          <h1 className="title-xl" style={{ marginTop: 6 }}>
            Réglages
          </h1>
        </header>

        <h2 className="section-title">Apparence</h2>
        <Segmented label="Thème" value={prefs.theme} options={THEMES} onChange={(theme) => setPrefs({ theme })} />

        <h2 className="section-title">Pendant le guide</h2>
        <div className="card list">
          <Row icon="vibrate" title="Vibration" sub="Un signal à chaque nouvelle étape, sur les téléphones compatibles">
            <Switch label="Vibration" checked={prefs.vibrate} onChange={(vibrate) => setPrefs({ vibrate })} />
          </Row>
          <Row icon="screen" title="Écran allumé" sub="Empêche la mise en veille pendant le massage">
            <Switch label="Écran allumé" checked={prefs.keepAwake} onChange={(keepAwake) => setPrefs({ keepAwake })} />
          </Row>
        </div>

        <h2 className="section-title">À savoir</h2>
        <div className="card list">
          <Row icon="shield" title="Sécurité et sources" sub="Contre-indications, références" onClick={() => navigate('/securite')} />
          <Row icon="replay" title="Revoir la présentation" onClick={() => setPrefs({ onboarded: false })} />
        </div>

        <div className="stack" style={{ alignItems: 'center', gap: 10, padding: '18px 10px 0', textAlign: 'center' }}>
          <Logo size={40} />
          <p className="small faint">
            <AppName /> · version 1.0
          </p>
        </div>
      </div>
    </main>
  );
}
