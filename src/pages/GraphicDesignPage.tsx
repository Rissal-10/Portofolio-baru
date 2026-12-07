import { useEffect, useState } from 'react';
import { GRAPHIC_WORLDS, type GraphicPrint } from '../data/portfolioData';

interface GraphicDesignPageProps {
  onBackToDoors: () => void;
}

export function GraphicDesignPage({ onBackToDoors }: GraphicDesignPageProps) {
  const [lightbox, setLightbox] = useState<{
    slides: string[];
    index: number;
    title: string;
  } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowLeft') {
        setLightbox((lb) =>
          lb ? { ...lb, index: (lb.index - 1 + lb.slides.length) % lb.slides.length } : null
        );
      }
      if (e.key === 'ArrowRight') {
        setLightbox((lb) =>
          lb ? { ...lb, index: (lb.index + 1) % lb.slides.length } : null
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const openPrint = (worldName: string, prints: GraphicPrint[], idx: number) => {
    const clicked = prints[idx];
    if (clicked.slides && clicked.slides.length > 0) {
      setLightbox({ slides: clicked.slides, index: 0, title: worldName });
    } else {
      setLightbox({
        slides: prints.map((p) => p.src),
        index: idx,
        title: worldName,
      });
    }
  };

  return (
    <main className="subpage-shell sub-graphic" style={{ paddingTop: 'var(--bar-h, 56px)' }}>
      <div className="wrap">
        <button type="button" className="backd show" onClick={onBackToDoors}>
          ← <span>Back to the doors</span>
        </button>

        <section className="intro">
          <h1>Graphic Design</h1>
          <p>
            Brand campaigns, social media creatives, posters and logos. Each brand hangs on its own
            line, in its own colours: scroll to walk along it, click any print to see it up close.
          </p>
          <span className="how">
            <i />
            Click any print to inspect
          </span>
        </section>
      </div>

      <section className="worlds" id="worlds" aria-label="Graphic design work">
        {GRAPHIC_WORLDS.map((w) => {
          const styleVars: Record<string, string> = {};
          w.style.split(';').forEach((pair) => {
            const [k, v] = pair.split(':').map((s) => s.trim());
            if (k && v) styleVars[k] = v;
          });

          return (
            <section
              key={w.key}
              className="world"
              style={{ ...styleVars, height: 'auto', minHeight: '85vh', paddingBlock: '3rem' } as React.CSSProperties}
              aria-label={w.label}
            >
              <div
                className="pin"
                style={{ position: 'relative', top: 0, height: 'auto', minHeight: '72vh', gap: '2rem' }}
              >
                <header className="w-head">
                  <p className="w-kicker">
                    <span>{w.num}</span>
                    <i />
                    <span>{w.category}</span>
                  </p>
                  <h2 className="w-name">
                    {w.nameItalic ? (
                      <>
                        {w.nameText.replace(w.nameItalic, '').trim()} <em>{w.nameItalic}</em>
                      </>
                    ) : (
                      w.nameText
                    )}
                  </h2>
                  <div>
                    <p className="w-desc">{w.desc}</p>
                    <ul className="w-tags">
                      {w.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </header>

                <div
                  className="line"
                  style={{ overflowX: 'auto', overflowY: 'visible', paddingBlock: '1.5rem 2.5rem' }}
                >
                  <div className="track" style={{ display: 'flex', gap: 'clamp(1rem, 2vw, 1.75rem)', paddingInline: 'clamp(1rem, 5vw, 5.5rem)' }}>
                    {w.prints.map((pr, pIdx) => (
                      <figure
                        key={pr.src + pIdx}
                        className={`print${pr.slides ? ' deck' : ''}`}
                        style={{ '--ar': pr.ar, flex: '0 0 auto' } as React.CSSProperties}
                      >
                        <span className="peg" aria-hidden="true" />
                        <button
                          type="button"
                          className="paper"
                          aria-label={`Open ${w.label} ${pIdx + 1}`}
                          onClick={() => openPrint(w.label, w.prints, pIdx)}
                        >
                          <img
                            src={pr.src}
                            alt={`${w.label} creative ${pIdx + 1}`}
                            loading="lazy"
                            decoding="async"
                            width={pr.w}
                            height={pr.h}
                            referrerPolicy="no-referrer"
                          />
                          {pr.badge && <span className="badge">{pr.badge}</span>}
                        </button>
                      </figure>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </section>

      {lightbox && (
        <div
          className="lb"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 130,
            background: 'rgba(10, 9, 9, 0.92)',
            display: 'grid',
            placeItems: 'center',
            padding: '2rem',
          }}
          onClick={() => setLightbox(null)}
        >
          <img
            src={lightbox.slides[lightbox.index]}
            alt={`${lightbox.title} ${lightbox.index + 1}`}
            style={{ maxHeight: '82vh', maxWidth: '88vw', objectFit: 'contain', borderRadius: '0.75rem' }}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className="chip"
            style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', color: '#E8E4E0', borderColor: 'rgba(232,228,224,.25)' }}
            onClick={() => setLightbox(null)}
          >
            Close
          </button>
          {lightbox.slides.length > 1 && (
            <>
              <button
                type="button"
                className="chip"
                aria-label="Previous slide"
                style={{ position: 'fixed', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: '#E8E4E0', borderColor: 'rgba(232,228,224,.25)' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((lb) =>
                    lb ? { ...lb, index: (lb.index - 1 + lb.slides.length) % lb.slides.length } : null
                  );
                }}
              >
                ←
              </button>
              <button
                type="button"
                className="chip"
                aria-label="Next slide"
                style={{ position: 'fixed', right: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: '#E8E4E0', borderColor: 'rgba(232,228,224,.25)' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((lb) =>
                    lb ? { ...lb, index: (lb.index + 1) % lb.slides.length } : null
                  );
                }}
              >
                →
              </button>
              <span
                className="chip tnum"
                style={{ position: 'fixed', bottom: '1.5rem', left: '50%', transform: 'translateX(-50%)', color: '#E8E4E0', borderColor: 'rgba(232,228,224,.2)' }}
              >
                {lightbox.title} · {lightbox.index + 1} / {lightbox.slides.length}
              </span>
            </>
          )}
        </div>
      )}
    </main>
  );
}
