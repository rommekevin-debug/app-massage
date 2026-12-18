import { useMemo, useState } from 'react';
import { BodyMap } from '../components/BodyMap';
import { CATEGORY_ICON, Icon, Logo } from '../components/Icon';
import { MassageCard } from '../components/MassageCard';
import { Preview } from '../components/Preview';
import { Segmented, Sheet } from '../components/ui';
import { AUDIENCES, CATEGORIES, zoneLabel } from '../data/catalog';
import { MASSAGES, durationLabel, massageById, totalSeconds } from '../data/massages';
import type { Audience, BodyZoneId } from '../data/types';
import { navigate } from '../lib/router';
import { setPrefs, usePrefs } from '../lib/store';
import { greeting } from '../lib/time';

/** Suggestion selon le moment de la journée et le public choisi. */
function suggestion(audience: Audience, h = new Date().getHours()) {
  if (audience === 'bebe') return { label: h >= 17 || h < 5 ? 'Pour ce soir' : 'Suggestion', id: h >= 17 || h < 5 ? 'bebe-coucher' : 'bebe-ventre' };
  if (h >= 18 || h < 5) return { label: 'Pour ce soir', id: 'cranien' };
  if (h < 12) return { label: 'Pour bien démarrer', id: 'suedois' };
  return { label: 'Pause de l’après-midi', id: 'nuque-trapezes' };
}

const minutes = MASSAGES.map((m) => Math.round(totalSeconds(m) / 60));
const TAGLINE = `${MASSAGES.length} massages de bien-être, de ${Math.min(...minutes)} à ${Math.max(...minutes)} minutes, pour délier un dos, dénouer une nuque ou apaiser bébé avant la nuit.`;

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
  const sug = suggestion(audience);
  const pick = massageById(sug.id)!;
  const gender = audience === 'lui' ? 'lui' : 'elle';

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

            <div className="welcome-visual">
              <span className="halo" />
              <Preview key={pick.id + gender} m={pick} gender={gender} className="hero-stage" inset={0.08} />
              <button type="button" className="welcome-pick" onClick={() => navigate(`/massage/${pick.id}`)}>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span className="eyebrow" style={{ color: 'var(--accent)' }}>
                    {sug.label}
                  </span>
                  <span className="title-md" style={{ display: 'block', marginTop: 2 }}>
                    {pick.name}
                  </span>
                  <span className="meta" style={{ marginTop: 4 }}>
                    <span>
                      <Icon name="clock" size={14} stroke={2} />
                      {durationLabel(totalSeconds(pick))}
                    </span>
                    <span>{pick.level}</span>
                  </span>
                </span>
                <span className="go" aria-hidden="true">
                  <Icon name="play" size={20} />
                </span>
              </button>
            </div>

            <div className="welcome-actions">
              <Segmented label="Personne massée" value={audience} options={AUDIENCES} onChange={(a) => setPrefs({ audience: a })} />
              <div className="welcome-buttons">
                <button type="button" className="btn" onClick={() => navigate('/massages')}>
                  Tous les massages
                </button>
                <button
                  type="button"
                  className="btn quiet"
                  onClick={() => document.getElementById('carte')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                >
                  Choisir une zone
                </button>
              </div>
            </div>
          </section>

          <div className="home-grid">
            <section id="carte" className="stack" style={{ gap: 12 }} aria-labelledby="carte-title">
              <h2 id="carte-title" className="section-title">
                Où masser&nbsp;?
              </h2>
              <div className="card bodymap">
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
