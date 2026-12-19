import { PRESSURE_LABEL, TECHNIQUES } from '../data/catalog';
import { durationLabel } from '../data/massages';
import { phasesOf } from '../data/passages';
import type { FigureKind, Step } from '../data/types';
import { usePrefs } from '../lib/store';
import { contactFor, CONTACT_LABEL } from '../player/Hand';
import { HandGlyph } from '../player/HandGlyph';
import { Stage } from '../player/Stage';
import { useLoopClock } from '../player/usePlayer';
import { Icon } from './Icon';
import { Pressure, Sheet } from './ui';

/*
 * Aperçu d'un geste ou d'une étape, dans une feuille qui monte du bas : la scène animée en boucle,
 * la pression, la partie de la main et la consigne. On l'ouvre depuis « Les gestes » et le « Déroulé »
 * d'une fiche, et depuis le protocole du composeur.
 */

interface Props {
  step: Step;
  figure: FigureKind;
  /** Au-dessus du titre : « Étape 3 sur 12 », ou le nom de la technique. */
  eyebrow: string;
  title: string;
  /** Texte principal. Absent : la consigne de l'étape. */
  text?: string;
  /** Petite ligne sous le texte (par exemple l'étape qui sert d'exemple). */
  note?: string;
  onClose: () => void;
  /** Navigation d'une étape à l'autre, sans refermer. */
  onPrev?: () => void;
  onNext?: () => void;
}

export function StepPreview({ step, figure, eyebrow, title, text, note, onClose, onPrev, onNext }: Props) {
  const { audience } = usePrefs();
  const t = useLoopClock();
  // Le premier passage suffit : la liaison est un simple effleurage.
  const ph = phasesOf(step)[0];
  const contact = contactFor(ph.hands);
  const passes = phasesOf(step).filter((p) => !p.label).length;

  return (
    <Sheet label={title} onClose={onClose}>
      <div className="stack" style={{ gap: 14 }}>
        <div className="spread">
          <div style={{ minWidth: 0 }}>
            <p className="eyebrow" style={{ color: 'var(--accent)' }}>
              {eyebrow}
            </p>
            <h2 className="title-lg" style={{ marginTop: 2 }}>
              {title}
            </h2>
          </div>
          <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="stage preview-stage">
          <Stage
            key={`${title}-${figure}`}
            kind={figure}
            gender={audience === 'lui' ? 'lui' : 'elle'}
            cam={ph.cam}
            zones={ph.zones}
            strokes={ph.strokes}
            hands={ph.hands}
            t={t}
            label={`Aperçu animé : ${title}`}
            className="stage-fill"
          />
          <div className="stage-chips">
            <span className="stage-chip">
              <Pressure level={ph.pressure} />
              {PRESSURE_LABEL[ph.pressure]}
            </span>
            <span className="stage-chip">
              <HandGlyph contact={contact} hands={ph.hands} />
              {CONTACT_LABEL[contact]}
            </span>
          </div>
        </div>

        <p className="small muted">
          {TECHNIQUES[step.technique].label} · {durationLabel(step.seconds)}
          {passes > 1 && ` en ${passes} passages`}
        </p>
        <p className="step-text" style={{ marginTop: -6 }}>
          {text ?? step.text}
        </p>
        {step.tip && !text && (
          <p className="step-tip" style={{ marginTop: -6 }}>
            <Icon name="bulb" size={16} />
            {step.tip}
          </p>
        )}
        {note && <p className="small faint">{note}</p>}

        {(onPrev || onNext) && (
          <div className="row" style={{ gap: 10 }}>
            <button type="button" className="btn quiet grow" disabled={!onPrev} onClick={onPrev}>
              <Icon name="back" size={18} />
              Précédente
            </button>
            <button type="button" className="btn quiet grow" disabled={!onNext} onClick={onNext}>
              Suivante
              <Icon name="chevron" size={18} />
            </button>
          </div>
        )}
      </div>
    </Sheet>
  );
}
