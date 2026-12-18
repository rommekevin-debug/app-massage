import { Icon } from '../components/Icon';
import { Bullets } from '../components/ui';
import { GENERAL_CAUTIONS, LEGAL_NOTICE, SOURCES } from '../data/catalog';
import { goBack } from '../lib/router';

export function Safety() {
  return (
    <main className="screen no-tabs narrow">
      <div className="stack">
        <div className="row">
          <button type="button" className="icon-btn" aria-label="Retour" onClick={() => goBack('/reglages')}>
            <Icon name="back" />
          </button>
        </div>
        <header>
          <p className="eyebrow">Pour tous les massages</p>
          <h1 className="title-xl" style={{ marginTop: 6 }}>
            Sécurité
          </h1>
          <p className="lead" style={{ marginTop: 10 }}>
            {LEGAL_NOTICE}
          </p>
        </header>

        {GENERAL_CAUTIONS.map((g, i) => (
          <section key={g.title} className="stack" style={{ gap: 12 }}>
            <h2 className="section-title">{g.title}</h2>
            <div className="card pad">
              <Bullets items={g.items} icon={i === 2 ? 'hand' : 'alert'} warn={i < 2} />
            </div>
          </section>
        ))}

        <section className="stack" style={{ gap: 12 }}>
          <h2 className="section-title">Sources</h2>
          <div className="card list">
            {SOURCES.map((s) =>
              s.url ? (
                <a key={s.label} className="list-row" href={s.url} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
                  <span className="ico">
                    <Icon name="link" size={18} />
                  </span>
                  <span className="grow small">{s.label}</span>
                </a>
              ) : (
                <div key={s.label} className="list-row">
                  <span className="ico">
                    <Icon name="book" size={18} />
                  </span>
                  <span className="grow small">{s.label}</span>
                </div>
              ),
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
