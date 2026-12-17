import { useMemo, useState } from 'react';
import { BodyMap } from '../components/BodyMap';
import { CATEGORY_ICON, Icon } from '../components/Icon';
import { MassageCard, Thumb } from '../components/MassageCard';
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
  const sugMassage = massageById(sug.id)!;

  return (
    <>
      <main className="screen">
        <div className="stack">
          <header className="home-head">
            <div>
              <p className="eyebrow">{greeting()}</p>
              <h1 className="title-xl" style={{ marginTop: 6 }}>
                Où masser aujourd’hui&nbsp;?
              </h1>
            </div>
          </header>

          <Segmented label="Personne massée" value={audience} options={AUDIENCES} onChange={(a) => setPrefs({ audience: a })} />

          <section className="card bodymap" aria-label="Carte du corps">
            <p className="hint">Touchez une zone pour voir les massages adaptés.</p>
            <BodyMap audience={audience} selected={zone} counts={counts} onSelect={setZone} />
          </section>

          <button type="button" className="card suggest lift" onClick={() => navigate(`/massage/${sugMassage.id}`)}>
            <Thumb m={sugMassage} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span className="eyebrow" style={{ color: 'var(--accent)' }}>
                {sug.label}
              </span>
              <span className="title-md" style={{ display: 'block', marginTop: 4 }}>
                {sugMassage.name}
              </span>
              <span className="meta" style={{ marginTop: 6 }}>
                <span>
                  <Icon name="clock" size={14} stroke={2} />
                  {durationLabel(totalSeconds(sugMassage))}
                </span>
                <span>{sugMassage.level}</span>
              </span>
            </span>
            <Icon name="chevron" size={20} className="faint" />
          </button>

          <h2 className="section-title">Catégories</h2>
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
              inZone.map((m) => <MassageCard key={m.id} m={m} />)
            ) : (
              <p className="muted">Aucun massage pour cette zone pour l’instant.</p>
            )}
          </div>
        </Sheet>
      )}
    </>
  );
}
