import { useState, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { Preview } from '../components/Preview';
import { StepPreview } from '../components/StepPreview';
import { Bullets, Pressure } from '../components/ui';
import { PRESSURE_LABEL, TECHNIQUES, categoryLabel } from '../data/catalog';
import { durationLabel, totalSeconds } from '../data/massages';
import { phasesOf } from '../data/passages';
import type { Massage, Step, TechniqueId } from '../data/types';
import { goBack, navigate } from '../lib/router';
import { toggleFavorite, usePrefs } from '../lib/store';
import { clock } from '../lib/time';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="stack" style={{ gap: 12 }}>
      <h2 className="section-title">{title}</h2>
      <div className="card pad">{children}</div>
    </section>
  );
}

/** Nombre de passages d'une étape longue (voir data/passages.ts). */
const passes = (s: Step) => phasesOf(s).filter((p) => !p.label).length;

export function Detail({ m }: { m: Massage }) {
  const { favorites, audience } = usePrefs();
  const fav = favorites.includes(m.id);
  const total = totalSeconds(m);
  const techniques = [...new Set(m.steps.map((s) => s.technique))] as TechniqueId[];
  const maxPressure = Math.max(...m.steps.map((s) => s.pressure)) as 1 | 2 | 3;

  // Aperçu animé ouvert : une étape du déroulé (son numéro) ou un geste (sa technique).
  const [open, setOpen] = useState<{ step: number } | { tech: TechniqueId } | null>(null);
  const close = () => setOpen(null);
  const example = (id: TechniqueId) => m.steps.find((s) => s.technique === id)!;

  return (
    <>
    <main className="screen no-tabs narrow">
      <div className="stack" style={{ gap: 18 }}>
        <div className="hero">
          <Preview m={m} gender={audience === 'lui' ? 'lui' : 'elle'} className="hero-stage" />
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
            <button key={id} type="button" className="gesture" onClick={() => setOpen({ tech: id })} aria-label={`Voir le geste : ${TECHNIQUES[id].label}`}>
              <span>
                <strong>{TECHNIQUES[id].label}</strong>
                <span className="muted small" style={{ display: 'block', marginTop: 3 }}>
                  {TECHNIQUES[id].definition}
                </span>
              </span>
              <span className="peek" aria-hidden="true">
                <Icon name="play" size={14} />
              </span>
            </button>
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
                  <button type="button" className="step-row" onClick={() => setOpen({ step: i })} aria-label={`Voir l’étape ${i + 1} : ${s.title}`}>
                  <span className="step-num">{i + 1}</span>
                  <span>
                    <span style={{ display: 'block', fontWeight: 600 }}>{s.title}</span>
                    <span className="small muted">
                      {TECHNIQUES[s.technique].label}
                      {passes(s) > 1 && ` · en ${passes(s)} passages`}
                    </span>
                  </span>
                  <span className="small faint" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {clock(s.seconds)}
                  </span>
                  </button>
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
    {open && 'step' in open && (
      <StepPreview
        step={m.steps[open.step]}
        figure={m.steps[open.step].figure ?? m.figure}
        eyebrow={`Étape ${open.step + 1} sur ${m.steps.length}`}
        title={m.steps[open.step].title}
        onClose={close}
        onPrev={open.step > 0 ? () => setOpen({ step: open.step - 1 }) : undefined}
        onNext={open.step < m.steps.length - 1 ? () => setOpen({ step: open.step + 1 }) : undefined}
      />
    )}
    {open && 'tech' in open && (
      <StepPreview
        step={example(open.tech)}
        figure={example(open.tech).figure ?? m.figure}
        eyebrow="Le geste"
        title={TECHNIQUES[open.tech].label}
        text={TECHNIQUES[open.tech].definition}
        note={`Dans ce massage : « ${example(open.tech).title} ».`}
        onClose={close}
      />
    )}
    </>
  );
}
