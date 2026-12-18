import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { StepPreview } from '../components/StepPreview';
import { Pressure } from '../components/ui';
import { BODY_ZONES, PRESSURE_LABEL, TECHNIQUES, zoneLabel } from '../data/catalog';
import { DURATIONS, INTENSITIES, compose, durationAllowed, type ComposeParams, type Composition, type Intensity } from '../data/composer';
import { durationLabel } from '../data/massages';
import type { BodyZoneId } from '../data/types';
import { navigate } from '../lib/router';
import { setPrefs, usePrefs } from '../lib/store';

/*
 * Composer son massage : on règle la durée, les zones et l'intensité ; le protocole se construit tout seul
 * (data/composer.ts). Une courte « réflexion » montre les règles appliquées, puis le déroulé s'affiche.
 */

const DEFAULT: Omit<ComposeParams, 'seed'> = { minutes: 30, zones: ['nuque', 'epaules', 'dos'], intensity: 'equilibre' };
const ALL_ZONES = BODY_ZONES.map((z) => z.id);

const TEMPO: Record<Intensity, string> = {
  doux: 'gestes ralentis, pression légère',
  equilibre: 'cadence classique, pression moyenne',
  tonique: 'gestes accélérés, percussions en fin de zone',
  profond: 'gestes lents, pressions tenues et appuyées',
};

const same = (a: Omit<ComposeParams, 'seed'>, b: Omit<ComposeParams, 'seed'> | null) =>
  !!b && a.minutes === b.minutes && a.intensity === b.intensity && [...a.zones].sort().join() === [...b.zones].sort().join();

/** Durée autorisée la plus proche de celle demandée. */
function nearest(minutes: number, zones: BodyZoneId[], intensity: Intensity) {
  const ok = DURATIONS.filter((d) => durationAllowed(d, zones, intensity));
  if (!ok.length || ok.includes(minutes)) return minutes;
  return ok.reduce((best, d) => (Math.abs(d - minutes) < Math.abs(best - minutes) ? d : best), ok[0]);
}

/** Les règles appliquées, dites simplement, pour la petite séquence de réflexion. */
function reasons(c: Composition, p: ComposeParams): string[] {
  const steps = c.massage.steps;
  const work = steps.filter((s) => s.technique !== 'contact' && s.technique !== 'effleurage');
  const kinds = new Set(steps.map((s) => s.technique));
  kinds.delete('contact');
  const shares = [...c.shares].sort((a, b) => b.seconds - a.seconds);
  return [
    `Ordre : ${c.shares.map((s) => zoneLabel(s.zone).toLowerCase()).join(', puis ')}`,
    `Temps réparti selon la surface : ${shares.map((s) => `${zoneLabel(s.zone).toLowerCase()} ${Math.round(s.seconds / 60)} min`).join(', ')}`,
    `${kinds.size} techniques, ${work.length} gestes de travail, du plus léger au plus profond`,
    `Effleurages pour ouvrir et fermer chaque zone`,
    `Rythme ${INTENSITIES.find((i) => i.id === p.intensity)!.label.toLowerCase()} : ${TEMPO[p.intensity]}`,
    `Chaque geste dure de ${durationLabel(Math.min(...steps.map((s) => s.seconds)))} à ${durationLabel(Math.max(...steps.map((s) => s.seconds)))}`,
  ];
}

export function Composer() {
  const prefs = usePrefs();
  const saved = prefs.compose;
  const [form, setForm] = useState<Omit<ComposeParams, 'seed'>>(() => (saved ? { minutes: saved.minutes, zones: saved.zones, intensity: saved.intensity } : DEFAULT));
  // État : réglages en cours, réflexion animée, ou protocole affiché.
  const [phase, setPhase] = useState<'form' | 'thinking' | 'result'>(() => (saved && compose(saved) ? 'result' : 'form'));
  const [shown, setShown] = useState(0);
  const [peek, setPeek] = useState<number | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const allowed = DURATIONS.filter((d) => form.zones.length > 0 && durationAllowed(d, form.zones, form.intensity));
  const params: ComposeParams | null = saved && same(form, saved) ? saved : null;
  const result = useMemo(() => (params ? compose(params) : null), [params]);
  const lines = useMemo(() => (result && params ? reasons(result, params) : []), [result, params]);

  const update = (patch: Partial<Omit<ComposeParams, 'seed'>>) => {
    setForm((f) => {
      const next = { ...f, ...patch };
      // Durée hors de portée pour ces zones : on prend la plus proche possible.
      if (!patch.minutes && next.zones.length) next.minutes = nearest(next.minutes, next.zones, next.intensity);
      return next;
    });
    setPhase('form');
  };

  const toggleZone = (z: BodyZoneId) => update({ zones: form.zones.includes(z) ? form.zones.filter((x) => x !== z) : [...form.zones, z] });
  const allOn = form.zones.length === ALL_ZONES.length;

  const run = (seed: number) => {
    setPrefs({ compose: { ...form, seed } });
    setShown(0);
    setPhase('thinking');
  };

  // Réflexion : les règles s'affichent une à une, puis le déroulé.
  useEffect(() => {
    if (phase !== 'thinking') return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shown >= lines.length) {
      const id = window.setTimeout(() => setPhase('result'), reduce ? 0 : 450);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setShown((n) => n + 1), reduce ? 0 : 380);
    return () => window.clearTimeout(id);
  }, [phase, shown, lines.length]);

  // Pendant la réflexion, on suit les lignes qui s'ajoutent ; à la fin, on montre le haut du protocole.
  useEffect(() => {
    const el = resultRef.current;
    const screen = el?.closest('.screen');
    if (!el || !screen) return;
    if (phase === 'thinking') screen.scrollTo({ top: screen.scrollHeight, behavior: 'smooth' });
    if (phase === 'result' && shown > 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [phase, shown]);

  const canRun = form.zones.length > 0 && durationAllowed(form.minutes, form.zones, form.intensity);

  return (
    <>
    <main className="screen narrow composer">
      <div className="stack">
        <header>
          <p className="eyebrow">Sur mesure</p>
          <h1 className="title-xl" style={{ marginTop: 6 }}>
            Composer
          </h1>
          <p className="lead" style={{ marginTop: 8 }}>
            Choisissez les zones, la durée et l’intensité : le protocole se construit tout seul, selon les règles des massages professionnels.
          </p>
        </header>

        <section className="stack" style={{ gap: 10 }} aria-labelledby="cz">
          <h2 className="section-title" id="cz">
            Zones
          </h2>
          <div className="chip-wrap" role="group" aria-labelledby="cz">
            <button type="button" className={`chip soft${allOn ? ' on' : ''}`} aria-pressed={allOn} onClick={() => update({ zones: allOn ? [] : ALL_ZONES })}>
              Tout le corps
            </button>
            {BODY_ZONES.map((z) => {
              const on = form.zones.includes(z.id);
              return (
                <button key={z.id} type="button" className={`chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggleZone(z.id)}>
                  {on && <Icon name="check" size={16} stroke={2.4} />}
                  {z.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="stack" style={{ gap: 10 }} aria-labelledby="cd">
          <h2 className="section-title" id="cd">
            Durée
          </h2>
          <div className="chip-wrap" role="group" aria-labelledby="cd">
            {DURATIONS.map((d) => {
              const ok = allowed.includes(d);
              return (
                <button key={d} type="button" className={`chip${form.minutes === d ? ' on' : ''}`} aria-pressed={form.minutes === d} disabled={!ok} onClick={() => update({ minutes: d })}>
                  {d} min
                </button>
              );
            })}
          </div>
          <p className="small muted">
            {!form.zones.length
              ? 'Choisissez au moins une zone.'
              : allowed.length
                ? `Pour ${form.zones.length > 1 ? 'ces zones' : 'cette zone'}, de ${allowed[0]} à ${allowed[allowed.length - 1]} min : assez pour chaque geste, sans en répéter un trop longtemps.`
                : 'Trop de zones pour les durées proposées : retirez-en une.'}
          </p>
        </section>

        <section className="stack" style={{ gap: 10 }} aria-labelledby="ci">
          <h2 className="section-title" id="ci">
            Intensité
          </h2>
          <div className="intensity-grid" role="radiogroup" aria-labelledby="ci">
            {INTENSITIES.map((i) => {
              const on = form.intensity === i.id;
              const p = i.id === 'doux' ? 1 : i.id === 'profond' ? 3 : 2;
              return (
                <button key={i.id} type="button" role="radio" aria-checked={on} className={`intensity${on ? ' on' : ''}`} onClick={() => update({ intensity: i.id })}>
                  <span className="row" style={{ justifyContent: 'space-between' }}>
                    <strong>{i.label}</strong>
                    <span aria-label={`Pression ${PRESSURE_LABEL[p].toLowerCase()}`}>
                      <Pressure level={p} />
                    </span>
                  </span>
                  <span className="small muted">{i.blurb}</span>
                </button>
              );
            })}
          </div>
        </section>

        {phase === 'form' && (
          <button type="button" className="btn block" disabled={!canRun} onClick={() => run(saved?.seed ?? 1)}>
            <Icon name="sparkle" size={20} />
            Composer mon massage
          </button>
        )}

        <div ref={resultRef} className="stack" style={{ gap: 14, scrollMarginTop: 16 }}>
          {phase === 'thinking' && (
            <div className="card pad thinking" aria-live="polite">
              <p className="row" style={{ gap: 8, fontWeight: 700 }}>
                <span className="dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                Composition en cours
              </p>
              <ul>
                {lines.slice(0, shown).map((l) => (
                  <li key={l}>
                    <Icon name="check" size={16} stroke={2.4} />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {phase === 'result' && result && params && (
            <>
              <div className="card pad compo-head" style={{ animation: 'rise .45s var(--ease) both' }}>
                <p className="eyebrow" style={{ color: 'var(--accent)' }}>
                  Votre protocole
                </p>
                <h2 className="title-lg" style={{ marginTop: 4 }}>
                  {result.massage.name}
                </h2>
                <p className="muted small" style={{ marginTop: 2 }}>
                  {durationLabel(params.minutes * 60)} · {result.massage.steps.length} étapes
                </p>
                <p className="small" style={{ marginTop: 8 }}>
                  {result.massage.position}
                </p>
                <div className="shares" aria-label="Répartition du temps">
                  {result.shares.map((s) => (
                    <div key={s.zone} className="share">
                      <span className="small">{zoneLabel(s.zone)}</span>
                      <span className="bar">
                        <span style={{ width: `${(s.seconds / (params.minutes * 60)) * 100}%` }} />
                      </span>
                      <span className="small faint">{Math.round(s.seconds / 60)} min</span>
                    </div>
                  ))}
                </div>
                <div className="row" style={{ gap: 10, marginTop: 16 }}>
                  <button type="button" className="btn grow" onClick={() => navigate('/lecteur/compose')}>
                    <Icon name="play" size={20} />
                    Commencer
                  </button>
                  <button type="button" className="btn quiet" onClick={() => run(params.seed + 1)} aria-label="Composer une autre variante">
                    <Icon name="replay" size={20} />
                    Varier
                  </button>
                </div>
              </div>

              <ol className="card list compo-steps" style={{ animation: 'rise .55s var(--ease) both' }}>
                {result.massage.steps.map((s, i) => (
                  <li key={s.title}>
                    <button type="button" className="list-row" onClick={() => setPeek(i)}>
                    <span className="num">{i + 1}</span>
                    <span className="grow">
                      <span style={{ display: 'block', fontWeight: 600 }}>{s.title}</span>
                      <span className="sub">
                        {TECHNIQUES[s.technique].label} · {s.hands} · {PRESSURE_LABEL[s.pressure].toLowerCase()}
                      </span>
                    </span>
                    <span className="small faint" style={{ whiteSpace: 'nowrap' }}>
                      {durationLabel(s.seconds)}
                    </span>
                    </button>
                  </li>
                ))}
              </ol>

            </>
          )}
        </div>
      </div>
    </main>
    {peek !== null && result && result.massage.steps[peek] && (
      <StepPreview
        step={result.massage.steps[peek]}
        figure={result.massage.steps[peek].figure ?? result.massage.figure}
        eyebrow={`Étape ${peek + 1} sur ${result.massage.steps.length}`}
        title={result.massage.steps[peek].title}
        onClose={() => setPeek(null)}
        onPrev={peek > 0 ? () => setPeek(peek - 1) : undefined}
        onNext={peek < result.massage.steps.length - 1 ? () => setPeek(peek + 1) : undefined}
      />
    )}
    </>
  );
}
