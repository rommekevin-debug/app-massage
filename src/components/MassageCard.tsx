import { categoryLabel } from '../data/catalog';
import { durationLabel, previewStep, totalSeconds } from '../data/massages';
import type { Massage } from '../data/types';
import { navigate } from '../lib/router';
import { usePrefs } from '../lib/store';
import { Stage } from '../player/Stage';
import { Icon } from './Icon';
import { LevelBars } from './ui';

/** Vignette : la silhouette cadrée sur l'étape la plus parlante, zones en surbrillance. */
export function Thumb({ m }: { m: Massage }) {
  const { audience } = usePrefs();
  const s = previewStep(m);
  return <Stage className="thumb" kind={m.figure} gender={audience === 'lui' ? 'lui' : 'elle'} cam={s.cam} zones={s.zones} inset={0.02} />;
}

/** `showLevel` à false quand la liste est déjà rangée sous un titre de niveau. */
export function MassageCard({ m, showLevel = true }: { m: Massage; showLevel?: boolean }) {
  const { favorites } = usePrefs();
  const fav = favorites.includes(m.id);
  return (
    <button type="button" className="card m-card lift" onClick={() => navigate(`/massage/${m.id}`)}>
      <Thumb m={m} />
      <span>
        <span className="name">{m.name}</span>
        <span className="short">{m.short}</span>
        <span className="meta">
          <span>
            <Icon name="clock" size={14} stroke={2} />
            {durationLabel(totalSeconds(m))}
          </span>
          <span>{categoryLabel(m.category)}</span>
          {showLevel && (
            <span>
              <LevelBars level={m.level} />
              {m.level}
            </span>
          )}
        </span>
      </span>
      {fav && (
        <span className="fav-dot" aria-label="Favori">
          <Icon name="heart" size={16} filled />
        </span>
      )}
    </button>
  );
}
