import { useRef, useState } from 'react';
import { AppName, Logo } from '../components/Icon';
import { Figure } from '../figures/Figure';
import { navigate } from '../lib/router';
import { setPrefs } from '../lib/store';
import { Stage } from '../player/Stage';
import { useLoopClock } from '../player/usePlayer';
import { Wheel, type WheelMode } from '../player/Wheel';

const LOOP = 'M94 200 C93 150 92 110 78 82 C70 86 68 120 72 160 C74 180 82 196 94 200';

const SLIDES = [
  {
    title: 'Des massages guidés, geste après geste',
    text: 'Chaque massage est découpé en étapes animées : où poser les mains, quel mouvement faire, et pendant combien de temps.',
  },
  {
    title: 'Touchez une zone, trouvez le bon massage',
    text: 'Dos, nuque, jambes ou pieds : la carte du corps vous propose les massages adaptés.',
  },
  {
    title: 'Suivez le rythme, la roue compte pour vous',
    text: 'Le chronomètre décompte chaque étape. Pause, retour ou étape suivante : vous gardez la main. Ces massages relèvent du bien-être, pas du soin.',
  },
];

function MapVisual() {
  const spots = [
    { x: 100, y: 58, d: 0 },
    { x: 80, y: 120, d: 0.7 },
    { x: 100, y: 190, d: 1.4 },
    { x: 116, y: 320, d: 2.1 },
  ];
  return (
    <svg viewBox="-20 -6 240 412" height="100%" aria-hidden="true" className="float">
      <Figure kind="back" gender="lui" />
      {spots.map((s) => (
        <g key={s.y}>
          <circle className="zone-ring" cx={s.x} cy={s.y} r={13} fill="none" stroke="var(--accent)" strokeWidth={2} style={{ animationDelay: `${s.d}s` }} />
          <circle cx={s.x} cy={s.y} r={6.5} fill="var(--accent)" stroke="#fff" strokeWidth={1.8} />
        </g>
      ))}
    </svg>
  );
}

export function Onboarding() {
  const [i, setI] = useState(0);
  const [mode, setMode] = useState<WheelMode>('step');
  const pager = useRef<HTMLDivElement>(null);
  const t = useLoopClock();
  const last = SLIDES.length - 1;

  const finish = () => {
    setPrefs({ onboarded: true });
    navigate('/', { replace: true });
  };
  const go = (n: number) => {
    const el = pager.current;
    if (el) el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' });
  };

  const demo = (t % 20) / 20;

  return (
    <main className="onb">
      <div className="onb-top">
        <span className="brand big">
          <Logo size={42} />
          <AppName />
        </span>
        {i < last && (
          <button type="button" className="link-btn" onClick={finish}>
            Passer
          </button>
        )}
      </div>

      <div className="pager" ref={pager} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {SLIDES.map((s, n) => (
          <section key={s.title} className="slide" aria-label={`${n + 1} sur ${SLIDES.length}`} aria-hidden={n !== i}>
            <div className="slide-visual">
              <span className="halo" />
              {n === 0 && (
                <Stage
                  kind="back"
                  gender="elle"
                  cam={[0, 0, 200, 250]}
                  strokes={[{ kind: 'glide', d: LOOP, mirror: true, cycle: 5 }]}
                  t={t}
                  inset={0.02}
                  className="onb-stage"
                />
              )}
              {n === 1 && <MapVisual />}
              {n === 2 && (
                <div className="float" style={{ transform: 'scale(1.45)' }}>
                  <Wheel
                    mode={mode}
                    onToggle={() => setMode((v) => (v === 'step' ? 'total' : 'step'))}
                    progress={mode === 'step' ? (demo * 4) % 1 : demo}
                    remaining={mode === 'step' ? 90 * (1 - ((demo * 4) % 1)) : 360 * (1 - demo)}
                    marks={[0, 0.25, 0.5, 0.75]}
                    current={Math.floor(demo * 4)}
                    seconds={t * 3}
                  />
                </div>
              )}
            </div>
            <div className="slide-text">
              <h1 className="title-xl">{s.title}</h1>
              <p className="lead">{s.text}</p>
            </div>
          </section>
        ))}
      </div>

      <div className="onb-foot">
        <div className="dots" aria-hidden="true">
          {SLIDES.map((s, n) => (
            <span key={s.title} className={n === i ? 'on' : undefined} />
          ))}
        </div>
        <button type="button" className="btn" style={{ minWidth: 150 }} onClick={() => (i < last ? go(i + 1) : finish())}>
          {i < last ? 'Suivant' : 'Commencer'}
        </button>
      </div>
    </main>
  );
}
