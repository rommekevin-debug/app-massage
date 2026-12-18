import { Icon } from '../components/Icon';
import { MassageCard } from '../components/MassageCard';
import { MASSAGES } from '../data/massages';
import { navigate } from '../lib/router';
import { usePrefs } from '../lib/store';

export function Favorites() {
  const { favorites, done } = usePrefs();
  const list = MASSAGES.filter((m) => favorites.includes(m.id));
  const sessions = Object.values(done).reduce((a, b) => a + b, 0);
  return (
    <main className="screen">
      <div className="stack">
        <header>
          <p className="eyebrow">Votre sélection</p>
          <h1 className="title-xl" style={{ marginTop: 6 }}>
            Favoris
          </h1>
        </header>
        {sessions > 0 && (
          <div className="card pad row">
            <span className="tag">
              <Icon name="check" size={14} stroke={2.4} />
              {sessions}
            </span>
            <span className="muted small">
              massage{sessions > 1 ? 's' : ''} suivi{sessions > 1 ? 's' : ''} jusqu’au bout
            </span>
          </div>
        )}
        {list.length ? (
          <div className="card-grid">
            {list.map((m) => (
              <MassageCard key={m.id} m={m} />
            ))}
          </div>
        ) : (
          <div className="card empty">
            <span className="ico">
              <Icon name="heart" size={28} />
            </span>
            <p className="title-md">Aucun favori</p>
            <p className="muted">Touchez le cœur sur la fiche d’un massage pour le retrouver ici.</p>
            <button type="button" className="btn" style={{ marginTop: 6 }} onClick={() => navigate('/massages', { replace: true })}>
              Parcourir les massages
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
