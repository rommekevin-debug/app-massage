import type { ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { Bullets, Pressure } from '../components/ui';
import { PRESSURE_LABEL, TECHNIQUES, categoryLabel } from '../data/catalog';
import { durationLabel, heroStep, totalSeconds } from '../data/massages';
import { VIEWBOX } from '../figures/geometry';
import type { Camera, Massage, TechniqueId } from '../data/types';
import { goBack, navigate } from '../lib/router';
import { toggleFavorite, usePrefs } from '../lib/store';
import { clock } from '../lib/time';
import { Stage } from '../player/Stage';
import { useLoopClock } from '../player/usePlayer';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="stack" style={{ gap: 12 }}>
      <h2 className="section-title">{title}</h2>
      <div className="card pad">{children}</div>
    </section>
  );
}

/** Élargit le cadre d'une étape pour l'en-tête de la fiche, sans sortir de la figure. */
function widen([x, y, w, h]: Camera, [W, H]: readonly [number, number], k = 1.3): Camera {
  const nw = Math.min(W, w * k);
  const nh = Math.min(H, h * k);
  const nx = Math.min(Math.max(0, x + w / 2 - nw / 2), W - nw);
  const ny = Math.min(Math.max(0, y + h / 2 - nh / 2), H - nh);
  return [nx, ny, nw, nh];
}

export function Detail({ m }: { m: Massage }) {
  const { favorites, audience } = usePrefs();
  const fav = favorites.includes(m.id);
  const t = useLoopClock();
  const hs = heroStep(m);
  const total = totalSeconds(m);
  const techniques = [...new Set(m.steps.map((s) => s.technique))] as TechniqueId[];
  const maxPressure = Math.max(...m.steps.map((s) => s.pressure)) as 1 | 2 | 3;

  return (
    <main className="screen no-tabs">
      <div className="stack" style={{ gap: 18 }}>
        <div className="hero">
          <Stage kind={m.figure} gender={audience === 'lui' ? 'lui' : 'elle'} cam={widen(hs.cam, VIEWBOX[m.figure])} zones={hs.zones} strokes={hs.strokes} hands={hs.hands} t={t} inset={0.1} label={`Aperçu animé : ${hs.title}`} className="hero-stage" />
          <div className="hero-bar">
            <button type="button" className="icon-btn glass" aria-label="Retour" onClick={() => goBack('/massages')}>
              <Icon name="back" />
            </button>
            <button type="button" className={`icon-btn glass${fav ? ' on' : ''}`} aria-pressed={fav} aria-label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'} onClick={() => toggleFavorite(m.id)}>
              <Icon name="heart" filled={fav} />
            </button>
          </div>
        </div>

        <header className="stack" style={{ gap: 10 }}>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
            <span className="tag">{categoryLabel(m.category)}</span>
            {m.warnings?.map((w) => (
              <span key={w} className="tag warn">
                <Icon name="alert" size={13} stroke={2.2} />
                {w}
              </span>
            ))}
          </div>
          <h1 className="title-lg">{m.name}</h1>
          <p className="lead">{m.intro}</p>
          {m.origin && <p className="small faint">Origine : {m.origin}</p>}
        </header>

        <div className="card facts">
          <div>
            <strong>{durationLabel(total)}</strong>
            <span>Durée</span>
          </div>
          <div>
            <strong>{m.steps.length}</strong>
            <span>Étapes</span>
          </div>
          <div>
            <strong>{m.level}</strong>
            <span>Niveau</span>
          </div>
        </div>

        <Section title="Bienfaits">
          <Bullets items={m.benefits} />
        </Section>

        <Section title="Avant de commencer">
          <div className="stack" style={{ gap: 14 }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: 6 }}>
                Position
              </p>
              <p>{m.position}</p>
            </div>
            <div>
              <p className="eyebrow" style={{ marginBottom: 8 }}>
                Matériel
              </p>
              <Bullets items={m.material} icon="layers" />
            </div>
            <div>
              <p className="eyebrow" style={{ marginBottom: 8 }}>
                Préparation
              </p>
              <Bullets items={m.prep} />
            </div>
          </div>
        </Section>

        <Section title="Précautions">
          <Bullets items={m.cautions} icon="alert" warn />
          <button type="button" className="list-row" style={{ padding: '14px 0 0', minHeight: 0, marginTop: 14, borderTop: '1px solid var(--line)' }} onClick={() => navigate('/securite')}>
            <span className="grow muted small">Contre-indications valables pour tous les massages</span>
            <Icon name="chevron" size={18} className="faint" />
          </button>
        </Section>

        <Section title="Les gestes">
          {techniques.map((id) => (
            <div key={id} className="gesture">
              <strong>{TECHNIQUES[id].label}</strong>
              <p className="muted small" style={{ marginTop: 3 }}>
                {TECHNIQUES[id].definition}
              </p>
            </div>
          ))}
          <p className="small faint" style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            Pression maximale : <Pressure level={maxPressure} /> {PRESSURE_LABEL[maxPressure]}
          </p>
        </Section>

        <section className="stack" style={{ gap: 12 }}>
          <h2 className="section-title">Déroulé</h2>
          <div className="card" style={{ padding: '4px 16px' }}>
            <ol className="steps-list">
              {m.steps.map((s, i) => (
                <li key={s.title}>
                  <span className="step-num">{i + 1}</span>
                  <span>
                    <span style={{ display: 'block', fontWeight: 600 }}>{s.title}</span>
                    <span className="small muted">{TECHNIQUES[s.technique].label}</span>
                  </span>
                  <span className="small faint" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {clock(s.seconds)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="cta-bar">
          <button type="button" className="btn block" onClick={() => navigate(`/lecteur/${m.id}`)}>
            <Icon name="play" size={20} />
            Commencer le guide
          </button>
        </div>
      </div>
    </main>
  );
}
