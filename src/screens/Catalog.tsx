import { useMemo } from 'react';
import { Icon } from '../components/Icon';
import { MassageCard } from '../components/MassageCard';
import { LevelBars } from '../components/ui';
import { CATEGORIES, LEVELS, TECHNIQUES, categoryLabel } from '../data/catalog';
import { MASSAGES } from '../data/massages';
import type { CategoryId, Level } from '../data/types';
import { navigate, useRoute } from '../lib/router';

/** Minuscules sans accents, pour une recherche tolérante. */
const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function Catalog() {
  const { query } = useRoute();
  const cat = (query.get('c') as CategoryId | null) ?? null;
  const level = (query.get('n') as Level | null) ?? null;
  const q = query.get('q') ?? '';

  const update = (next: { c?: string | null; n?: string | null; q?: string }) => {
    const p = new URLSearchParams();
    const c = next.c === undefined ? cat : next.c;
    const n = next.n === undefined ? level : next.n;
    const text = next.q === undefined ? q : next.q;
    if (c) p.set('c', c);
    if (n) p.set('n', n);
    if (text) p.set('q', text);
    const qs = p.toString();
    navigate(`/massages${qs ? `?${qs}` : ''}`, { replace: true });
  };

  const list = useMemo(() => {
    const needle = fold(q.trim());
    return MASSAGES.filter((m) => {
      if (cat && m.category !== cat) return false;
      if (level && m.level !== level) return false;
      if (!needle) return true;
      const hay = fold([m.name, m.short, m.level, categoryLabel(m.category), ...m.steps.map((s) => TECHNIQUES[s.technique].label)].join(' '));
      return needle.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [cat, level, q]);

  const blurb = cat ? CATEGORIES.find((c) => c.id === cat)?.blurb : null;
  // Sans filtre de niveau, la liste est rangée par niveau, chacun sous son titre.
  const groups = (level ? LEVELS.filter((l) => l.id === level) : LEVELS).map((l) => ({ ...l, items: list.filter((m) => m.level === l.id) })).filter((g) => g.items.length);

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
          <input type="search" placeholder="Rechercher : shiatsu, nuque, pieds…" value={q} onChange={(e) => update({ q: e.target.value })} enterKeyHint="search" />
          {q && (
            <button type="button" className="link-btn" style={{ padding: 6 }} aria-label="Effacer la recherche" onClick={() => update({ q: '' })}>
              <Icon name="close" size={18} />
            </button>
          )}
        </label>

        <div className="filters">
          <div className="chips" role="group" aria-label="Catégories">
            <button type="button" className={`chip${cat ? '' : ' on'}`} aria-pressed={!cat} onClick={() => update({ c: null })}>
              Toutes
            </button>
            {CATEGORIES.map((c) => (
              <button key={c.id} type="button" className={`chip${cat === c.id ? ' on' : ''}`} aria-pressed={cat === c.id} onClick={() => update({ c: cat === c.id ? null : c.id })}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="chips" role="group" aria-label="Niveaux">
            <button type="button" className={`chip soft${level ? '' : ' on'}`} aria-pressed={!level} onClick={() => update({ n: null })}>
              Tous niveaux
            </button>
            {LEVELS.map((l) => (
              <button key={l.id} type="button" className={`chip soft${level === l.id ? ' on' : ''}`} aria-pressed={level === l.id} onClick={() => update({ n: level === l.id ? null : l.id })}>
                <LevelBars level={l.id} />
                {l.id}
              </button>
            ))}
          </div>
        </div>

        {blurb && <p className="lead" style={{ marginTop: -6 }}>{blurb}</p>}

        {groups.length ? (
          groups.map((g) => (
            <section key={g.id} className="stack" style={{ gap: 12 }} aria-label={g.id}>
              <div className="level-head">
                <h2 className="section-title" style={{ margin: 0 }}>
                  {g.id}
                  <span className="small faint">
                    {g.items.length} massage{g.items.length > 1 ? 's' : ''}
                  </span>
                </h2>
                <p className="small muted">{g.blurb}</p>
              </div>
              <div className="card-grid">
                {g.items.map((m) => (
                  <MassageCard key={m.id} m={m} showLevel={false} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="card empty">
            <span className="ico">
              <Icon name="search" size={28} />
            </span>
            <p className="title-md">Aucun résultat</p>
            <p className="muted">Essayez un autre mot, ou retirez un filtre.</p>
          </div>
        )}
      </div>
    </main>
  );
}
