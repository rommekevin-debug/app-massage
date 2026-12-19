import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { Pressure } from '../components/ui';
import { PRESSURE_LABEL, TECHNIQUES } from '../data/catalog';
import { durationLabel } from '../data/massages';
import { phaseAt, phasesOf } from '../data/passages';
import type { Massage } from '../data/types';
import { goBack, navigate } from '../lib/router';
import { markDone, usePrefs } from '../lib/store';
import { contactFor, CONTACT_LABEL } from '../player/Hand';
import { HandGlyph } from '../player/HandGlyph';
import { Stage } from '../player/Stage';
import { usePlayer } from '../player/usePlayer';
import { Wheel, type WheelMode } from '../player/Wheel';

function Ctl({ icon, label, onClick, disabled }: { icon: IconName; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="ctl" onClick={onClick} disabled={disabled}>
      <span className="icon-btn">
        <Icon name={icon} size={20} filled={icon === 'prev' || icon === 'next' || icon === 'stop'} />
      </span>
      {label}
    </button>
  );
}

/**
 * Lecteur. `back` : page de retour (la fiche du massage, ou le composeur pour un massage composé).
 */
export function Player({ m, back = `/massage/${m.id}`, backLabel = 'Retour à la fiche' }: { m: Massage; back?: string; backLabel?: string }) {
  const prefs = usePrefs();
  const onDone = useCallback(() => markDone(m.id), [m.id]);
  const p = usePlayer(m, { vibrate: prefs.vibrate, keepAwake: prefs.keepAwake, onDone });
  const [mode, setMode] = useState<WheelMode>('step');
  const { step, index, status } = p;
  // Une étape longue se fait en plusieurs passages, séparés par un effleurage de liaison (voir data/passages.ts).
  const phases = useMemo(() => phasesOf(step), [step]);
  const pi = phaseAt(phases, p.stepElapsed);
  const ph = phases[pi];
  const passes = phases.filter((f) => !f.label);
  const passNo = passes.indexOf(ph) + 1;
  const phaseRemaining = ph.at + ph.seconds - p.stepElapsed;
  const contact = contactFor(ph.hands);
  const last = m.steps.length - 1;
  const running = status === 'playing';
  const nextPhase = pi < phases.length - 1 ? phases[pi + 1] : null;
  const upcoming =
    running && nextPhase && phaseRemaining <= 4
      ? { title: nextPhase.label ?? `Passage ${passes.indexOf(nextPhase) + 1} sur ${passes.length}`, left: phaseRemaining }
      : index < last && running && p.stepRemaining <= 5
        ? { title: m.steps[index + 1].title, left: p.stepRemaining }
        : null;

  // Petite vibration à chaque changement de passage.
  const prevPhase = useRef(pi);
  useEffect(() => {
    if (prevPhase.current !== pi && pi > 0 && running && prefs.vibrate) navigator.vibrate?.(25);
    prevPhase.current = pi;
  }, [pi, running, prefs.vibrate]);

  return (
    <main className="player">
      <header className="player-head">
        <button type="button" className="icon-btn" aria-label="Quitter le guide" onClick={() => goBack(back)}>
          <Icon name="close" size={20} />
        </button>
        <div style={{ minWidth: 0 }}>
          <p className="t">{m.name}</p>
          <p className="small muted" aria-live="polite">
            Étape {index + 1} sur {m.steps.length}
          </p>
        </div>
        <span />
      </header>

      <div className={`stage${running ? '' : ' paused'}`}>
        <Stage
          kind={step.figure ?? m.figure}
          gender={prefs.audience === 'lui' ? 'lui' : 'elle'}
          cam={ph.cam}
          zones={ph.zones}
          strokes={ph.strokes}
          hands={ph.hands}
          t={p.stepElapsed - ph.at}
          label={`Illustration de l’étape : ${step.title}`}
          className="stage-fill"
        />
        <div className="stage-chips">
          <span className="stage-chip" aria-label={`Pression ${PRESSURE_LABEL[ph.pressure].toLowerCase()}`}>
            <Pressure level={ph.pressure} />
            {PRESSURE_LABEL[ph.pressure]}
          </span>
          <span className="stage-chip" aria-label={`Avec : ${CONTACT_LABEL[contact].toLowerCase()}`}>
            <HandGlyph contact={contact} hands={ph.hands} />
            {CONTACT_LABEL[contact]}
          </span>
        </div>

        {upcoming && (
          <div className="next-banner" role="status">
            <span className="count">{Math.ceil(upcoming.left)}</span>
            <span style={{ minWidth: 0 }}>
              <span className="muted">Ensuite : </span>
              <strong>{upcoming.title}</strong>
            </span>
          </div>
        )}

        {status === 'countdown' && (
          <div className="overlay" aria-live="assertive">
            {p.count > 0 && (
              <span key={p.count} className="countdown">
                {p.count}
              </span>
            )}
          </div>
        )}

        {status === 'done' && (
          <div className="overlay">
            <div className="card done-card">
              <span className="badge">
                <Icon name="check" size={32} stroke={2.4} />
              </span>
              <h2 className="title-lg">Massage terminé</h2>
              <p className="muted" style={{ margin: '6px 0 18px' }}>
                {durationLabel(p.total)} · {m.steps.length} étapes. Laisse la personne se relever doucement.
              </p>
              <div className="stack" style={{ gap: 10 }}>
                <button type="button" className="btn block" onClick={p.toggle}>
                  <Icon name="replay" size={20} />
                  Recommencer
                </button>
                <button type="button" className="btn quiet block" onClick={() => navigate(back, { replace: true })}>
                  {backLabel}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="player-side">
        <div className="segbar" role="group" aria-label="Étapes">
          {m.steps.map((s, i) => {
            const f = i < index ? 1 : i > index ? 0 : Math.min(1, p.stepElapsed / s.seconds);
            return (
              <button
                key={i}
                type="button"
                className={i === index ? 'cur' : undefined}
                style={{ flex: s.seconds }}
                aria-label={`Aller à l’étape ${i + 1} : ${s.title}`}
                aria-current={i === index ? 'step' : undefined}
                onClick={() => p.goTo(i)}
              >
                <span className="fill" style={{ width: `${f * 100}%` }} />
              </button>
            );
          })}
        </div>

        <section className="step-info">
          <Wheel
            mode={mode}
            onToggle={() => setMode((v) => (v === 'step' ? 'total' : 'step'))}
            progress={mode === 'step' ? p.stepElapsed / step.seconds : p.elapsed / p.total}
            remaining={mode === 'step' ? p.stepRemaining : p.remaining}
            marks={p.starts.map((s) => s / p.total)}
            current={index}
            seconds={p.elapsed}
          />
          <div style={{ minWidth: 0 }}>
            <p className="eyebrow" style={{ color: 'var(--accent)' }}>
              {TECHNIQUES[ph.technique].label}
            </p>
            <h1 className="t" style={{ marginTop: 4 }} key={index}>
              {step.title}
            </h1>
            {phases.length > 1 && (
              <p className="phase-line" key={`ph${index}-${pi}`} aria-live="polite">
                {ph.label ?? `Passage ${passNo} sur ${passes.length}`}
                <span className="muted"> · {durationLabel(Math.round(ph.seconds))}</span>
              </p>
            )}
          </div>
        </section>

        <div key={`txt${index}-${ph.text ? pi : 0}`} style={{ animation: 'rise .45s var(--ease) both' }}>
          <p className="step-text">{ph.text ?? step.text}</p>
          {step.tip && !ph.text && (
            <p className="step-tip">
              <Icon name="bulb" size={16} />
              {step.tip}
            </p>
          )}
        </div>

        <nav className="controls" aria-label="Commandes du guide">
          <Ctl icon="restart" label="Début" onClick={p.restart} />
          <Ctl icon="prev" label="Précédente" onClick={p.prev} />
          <button type="button" className={`play${status === 'ready' ? ' idle' : ''}`} aria-label={running || status === 'countdown' ? 'Pause' : 'Lecture'} onClick={p.toggle}>
            <Icon name={running || status === 'countdown' ? 'pause' : 'play'} size={30} stroke={running || status === 'countdown' ? 2.6 : 1.8} />
          </button>
          <Ctl icon="next" label="Suivante" onClick={p.next} disabled={index === last} />
          <Ctl icon="stop" label="Arrêter" onClick={p.stop} disabled={status === 'ready' && p.elapsed === 0} />
        </nav>
      </div>
    </main>
  );
}
