import { useMemo } from 'react';
import { Icon } from '../components/Icon';
import { MassageCard } from '../components/MassageCard';
import { CATEGORIES, TECHNIQUES, categoryLabel } from '../data/catalog';
import { MASSAGES } from '../data/massages';
import type { CategoryId } from '../data/types';
import { navigate, useRoute } from '../lib/router';

/** Minuscules sans accents, pour une recherche tolérante. */
const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function Catalog() {
  const { query } = useRoute();
  const cat = (query.get('c') as CategoryId | null) ?? null;
  const q = query.get('q') ?? '';

  const update = (next: { c?: string | null; q?: string }) => {
    const p = new URLSearchParams();
    const c = next.c === undefined ? cat : next.c;
    const text = next.q === undefined ? q : next.q;
    if (c) p.set('c', c);
    if (text) p.set('q', text);
    const qs = p.toString();
    navigate(`/massages${qs ? `?${qs}` : ''}`, { replace: true });
  };

  const list = useMemo(() => {
    const needle = fold(q.trim());
    return MASSAGES.filter((m) => {
      if (cat && m.category !== cat) return false;
      if (!needle) return true;
      const hay = fold([m.name, m.short, categoryLabel(m.category), ...m.steps.map((s) => TECHNIQUES[s.technique].label)].join(' '));
      return needle.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [cat, q]);

  const blurb = cat ? CATEGORIES.find((c) => c.id === cat)?.blurb : null;

  return (
    <main className="screen">
      <div className="stack">
        <header>
          <p className="eyebrow">Bibliothèque</p>
          <h1 className="title-xl" style={{ marginTop: 6 }}>
            Massages
          </h1>
        </header>

        <label className="search">
          <Icon name="search" size={20} />
          <span className="sr-only">Rechercher un massage</span>
          <input type="search" placeholder="Rechercher : nuque, pierres, bébé…" value={q} onChange={(e) => update({ q: e.target.value })} enterKeyHint="search" />
          {q && (
            <button type="button" className="link-btn" style={{ padding: 6 }} aria-label="Effacer la recherche" onClick={() => update({ q: '' })}>
              <Icon name="close" size={18} />
            </button>
          )}
        </label>

        <div className="chips" role="group" aria-label="Catégories">
          <button type="button" className={`chip${cat ? '' : ' on'}`} aria-pressed={!cat} onClick={() => update({ c: null })}>
            Tous
          </button>
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" className={`chip${cat === c.id ? ' on' : ''}`} aria-pressed={cat === c.id} onClick={() => update({ c: cat === c.id ? null : c.id })}>
              {c.label}
            </button>
          ))}
        </div>

        {blurb && <p className="lead" style={{ marginTop: -6 }}>{blurb}</p>}

        {list.length ? (
          <div className="card-grid">
            {list.map((m) => (
              <MassageCard key={m.id} m={m} />
            ))}
          </div>
        ) : (
          <div className="card empty">
            <span className="ico">
              <Icon name="search" size={28} />
            </span>
            <p className="title-md">Aucun résultat</p>
            <p className="muted">Essayez un autre mot, ou retirez le filtre de catégorie.</p>
          </div>
        )}
      </div>
    </main>
  );
}
