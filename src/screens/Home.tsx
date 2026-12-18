import { useMemo, useState } from 'react';
import { BodyMap } from '../components/BodyMap';
import { CATEGORY_ICON, Icon, Logo } from '../components/Icon';
import { MassageCard } from '../components/MassageCard';
import { Segmented, Sheet } from '../components/ui';
import { AUDIENCES, CATEGORIES, zoneLabel } from '../data/catalog';
import { MASSAGES, totalSeconds } from '../data/massages';
import type { BodyZoneId } from '../data/types';
import { navigate } from '../lib/router';
import { setPrefs, usePrefs } from '../lib/store';
import { greeting } from '../lib/time';

const minutes = MASSAGES.map((m) => Math.round(totalSeconds(m) / 60));
const TAGLINE = `${MASSAGES.length} massages guidés, de ${Math.min(...minutes)} à ${Math.max(...minutes)} minutes, du débutant à l’expérimenté.`;

const today = () => new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

export function Home() {
  const { audience } = usePrefs();
  const [zone, setZone] = useState<BodyZoneId | null>(null);

  const forAudience = useMemo(() => MASSAGES.filter((m) => m.audience.includes(audience)), [audience]);
  const counts = useMemo(() => {
    const c: Partial<Record<BodyZoneId, number>> = {};
    for (const m of forAudience) for (const z of m.bodyZones) c[z] = (c[z] ?? 0) + 1;
    return c;
  }, [forAudience]);
  const inZone = zone ? forAudience.filter((m) => m.bodyZones.includes(zone)) : [];

  return (
    <>
      <main className="screen home">
        <div className="stack">
          <section className="welcome" aria-labelledby="welcome-title">
            <div className="welcome-bar">
              <span className="brand">
                <Logo size={30} />
                Paume
              </span>
              <button type="button" className="link-btn row" style={{ gap: 6 }} onClick={() => navigate('/securite')}>
                <Icon name="shield" size={18} />
                Précautions
              </button>
            </div>

            <div className="welcome-text">
              <p className="eyebrow">
                {greeting()} · {today()}
              </p>
              <h1 id="welcome-title" className="welcome-title">
                Le bon geste, <span className="accent">au&nbsp;bon&nbsp;endroit.</span>
              </h1>
              <p className="lead">{TAGLINE}</p>
            </div>

            <div className="welcome-actions">
              <Segmented label="Personne massée" value={audience} options={AUDIENCES} onChange={(a) => setPrefs({ audience: a })} />
            </div>

            <div className="welcome-map" aria-label="Carte du corps">
              <p className="hint">Touchez une zone pour voir les massages adaptés.</p>
              <BodyMap audience={audience} selected={zone} counts={counts} onSelect={setZone} />
            </div>
          </section>

          <section className="stack" style={{ gap: 12 }} aria-labelledby="cat-title">
            <h2 id="cat-title" className="section-title">
              Catégories
            </h2>
            <div className="cat-grid">
              {CATEGORIES.map((c) => {
                const n = MASSAGES.filter((m) => m.category === c.id).length;
                return (
                  <button key={c.id} type="button" className="card cat-card lift" onClick={() => navigate(`/massages?c=${c.id}`)}>
                    <span className="ico">
                      <Icon name={CATEGORY_ICON[c.id]} size={22} />
                    </span>
                    <span>
                      <span className="title-md" style={{ display: 'block', fontSize: 17 }}>
                        {c.label}
                      </span>
                      <span className="small muted">
                        {n} massage{n > 1 ? 's' : ''}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {zone && (
        <Sheet label={zoneLabel(zone)} onClose={() => setZone(null)}>
          <div className="stack">
            <div className="spread">
              <div>
                <p className="eyebrow">Zone</p>
                <h2 className="title-lg">{zoneLabel(zone)}</h2>
              </div>
              <button type="button" className="icon-btn" aria-label="Fermer" onClick={() => setZone(null)}>
                <Icon name="close" size={20} />
              </button>
            </div>
            {inZone.length ? (
              <div className="card-grid">
                {inZone.map((m) => (
                  <MassageCard key={m.id} m={m} />
                ))}
              </div>
            ) : (
              <p className="muted">Aucun massage pour cette zone pour l’instant.</p>
            )}
          </div>
        </Sheet>
      )}
    </>
  );
}
