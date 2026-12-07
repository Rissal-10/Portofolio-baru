import { useEffect, useRef, useState } from 'react';
import { GRAPHIC_WORLDS, type GraphicPrint } from '../data/portfolioData';
import { computeClotheslinePrintHeight } from '../utils/portfolioLogic';
import { resizeSmoothScroll } from '../utils/smoothScroll';

interface GraphicDesignPageProps {
  skipGlow?: boolean;
  onBackToDoors: () => void;
}

interface LightboxState {
  slides: string[];
  index: number;
  title: string;
}

export function GraphicDesignPage({ skipGlow = false, onBackToDoors }: GraphicDesignPageProps) {
  const worldsRef = useRef<HTMLElement>(null);
  const swipeStartRef = useRef<number | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  // Sticky horizontal clothesline layout + scroll-linked translation + pendulum sway
  useEffect(() => {
    const root = worldsRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const worldEls = Array.from(root.querySelectorAll<HTMLElement>('.world'));

    type WorldState = {
      el: HTMLElement;
      head: HTMLElement | null;
      track: HTMLElement | null;
      bar: HTMLElement | null;
      prints: HTMLElement[];
      dist: number;
      prevP: number;
      ang: number;
      vel: number;
    };

    const states: WorldState[] = worldEls.map((el) => ({
      el,
      head: el.querySelector<HTMLElement>('.w-head'),
      track: el.querySelector<HTMLElement>('.track'),
      bar: el.querySelector<HTMLElement>('.w-bar'),
      prints: Array.from(el.querySelectorAll<HTMLElement>('.print')),
      dist: 0,
      prevP: 0,
      ang: 0,
      vel: 0,
    }));

    let cachedNav = 72;

    const layout = () => {
      cachedNav =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
      const vh = Math.max(360, window.innerHeight - cachedNav);
      const mobile = window.innerWidth < 768;

      states.forEach((st, wIdx) => {
        const worldData = GRAPHIC_WORLDS[wIdx];
        const headH = st.head?.offsetHeight || 160;
        const ph = computeClotheslinePrintHeight(
          window.innerHeight,
          cachedNav,
          headH,
          window.innerWidth
        );
        st.el.style.setProperty('--ph', `${ph}px`);

        // Set explicit width on each print img from known aspect ratio so track width is exact before image decode
        const innerImgH = Math.max(100, ph - 16);
        st.prints.forEach((prEl, pIdx) => {
          const pr = worldData?.prints[pIdx];
          const img = prEl.querySelector<HTMLImageElement>('img');
          if (img && pr) {
            img.style.width = `${Math.round(innerImgH * pr.ar)}px`;
            img.style.height = '100%';
          }
        });

        if (st.track && st.prints.length > 0) {
          const padLeft = parseFloat(getComputedStyle(st.track).paddingLeft) || 20;
          const last = st.prints[st.prints.length - 1];
          const totalWidth = last.offsetLeft + last.offsetWidth + padLeft;
          st.dist = Math.max(0, totalWidth - window.innerWidth);
          const scrollLen = vh + st.dist * (mobile ? 1.05 : 1);
          st.el.style.setProperty('--h', `${Math.round(scrollLen)}px`);
        }
      });
      resizeSmoothScroll();
    };

    let rafId = 0;
    let lastTs = 0;

    const updateFrame = (now: number) => {
      rafId = 0;
      const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 1 / 60;
      lastTs = now;
      const scale60 = dt * 60;
      const winH = window.innerHeight;
      let needsMore = false;

      // Read phase: batch all world bounding rects before mutating any transforms
      const rects = states.map((st) => st.el.getBoundingClientRect());

      // Write phase
      for (let wIdx = 0; wIdx < states.length; wIdx++) {
        const st = states[wIdx];
        const rect = rects[wIdx];
        const nearView = rect.bottom > -120 && rect.top < winH + 120;
        if (!nearView && st.track?.style.transform) {
          continue;
        }

        const span = Math.max(1, rect.height - (winH - cachedNav));
        const p = Math.max(0, Math.min(1, (cachedNav - rect.top) / span));
        const dp = p - st.prevP;

        if (st.track && (Math.abs(dp) > 0.0001 || !st.track.style.transform)) {
          st.track.style.transform = `translate3d(${(-p * st.dist).toFixed(2)}px, 0, 0)`;
        }
        if (st.bar && (Math.abs(dp) > 0.0001 || !st.bar.style.getPropertyValue('--p'))) {
          st.bar.style.setProperty('--p', p.toFixed(4));
        }

        const inView = rect.bottom > 0 && rect.top < winH;
        if (!reducedMotion && inView) {
          const dx = dp * st.dist;
          st.vel += dx * 0.012;
          st.vel *= Math.pow(0.86, scale60);
          st.ang += st.vel * scale60;
          st.ang *= Math.pow(0.88, scale60);
          const clamped = Math.max(-7, Math.min(7, st.ang));

          if (Math.abs(clamped) > 0.04 || Math.abs(st.vel) > 0.02) {
            needsMore = true;
            for (let idx = 0; idx < st.prints.length; idx++) {
              const factor = 0.82 + (idx % 3) * 0.14;
              st.prints[idx].style.transform = `rotate(${(clamped * factor).toFixed(2)}deg)`;
            }
          } else if (st.ang !== 0 || st.vel !== 0) {
            st.ang = 0;
            st.vel = 0;
            for (let idx = 0; idx < st.prints.length; idx++) {
              if (st.prints[idx].style.transform) st.prints[idx].style.transform = '';
            }
          }
        }
        st.prevP = p;
      }

      if (needsMore) {
        rafId = requestAnimationFrame(updateFrame);
      } else {
        lastTs = 0;
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateFrame);
    };

    const onResize = () => {
      layout();
      scheduleUpdate();
    };

    layout();
    updateFrame(performance.now());
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onResize).catch(() => {});
    }

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Keyboard navigation for lightbox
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
      setLightbox({
        slides: clicked.slides,
        index: 0,
        title: clicked.title || worldName,
      });
    } else {
      setLightbox({
        slides: prints.map((p) => p.src),
        index: idx,
        title: clicked.title || worldName,
      });
    }
  };

  const stepSlide = (delta: number) => {
    setLightbox((lb) =>
      lb ? { ...lb, index: (lb.index + delta + lb.slides.length) % lb.slides.length } : null
    );
  };

  return (
    <main className="subpage-shell sub-graphic" style={{ paddingTop: 'var(--nav-h, 84px)' }}>
      {!skipGlow && <div className="glow" aria-hidden="true" />}
      <div className="wrap">
        <button type="button" className="backd show" onClick={onBackToDoors}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span>Back to the doors</span>
        </button>

        <section className="intro">
          <h1>Graphic Design</h1>
          <p>
            Brand campaigns, social media creatives, posters and logos. Each brand hangs on its own
            line, in its own colours: scroll to walk along it, click any print to see it up close.
          </p>
          <span className="how">
            <i />
            Scroll to walk the line · Click any print
          </span>
        </section>
      </div>

      <section className="worlds" id="worlds" ref={worldsRef} aria-label="Graphic design work">
        {GRAPHIC_WORLDS.map((w, wIdx) => {
          const styleVars: Record<string, string> = {};
          w.style.split(';').forEach((pair) => {
            const [k, v] = pair.split(':').map((s) => s.trim());
            if (k && v) styleVars[k] = v;
          });

          return (
            <section
              key={w.key}
              className="world"
              style={styleVars as React.CSSProperties}
              aria-label={w.label}
            >
              <div className="pin">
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

                <div className="line">
                  <div className="track">
                    {w.prints.map((pr, pIdx) => (
                      <figure
                        key={pr.src + pIdx}
                        className={`print${pr.slides ? ' deck' : ''}${pr.dark ? ' dark' : ''}`}
                        style={{ '--ar': pr.ar } as React.CSSProperties}
                      >
                        <span className="peg" aria-hidden="true" />
                        <button
                          type="button"
                          className="paper"
                          aria-label={`Open ${pr.title || `${w.label} ${pIdx + 1}`}`}
                          onClick={() => openPrint(w.label, w.prints, pIdx)}
                        >
                          <img
                            src={pr.src}
                            alt={pr.title || `${w.label} creative ${pIdx + 1}`}
                            loading={wIdx === 0 && pIdx < 4 ? 'eager' : 'lazy'}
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

                <div className="w-foot" aria-hidden="true">
                  <div className="w-bar">
                    <i />
                  </div>
                  <span className="w-hint">{wIdx === 0 ? 'Scroll →' : w.label}</span>
                </div>
              </div>
            </section>
          );
        })}
      </section>

      <div
        className={`lb${lightbox ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={lightbox?.title || 'Print preview'}
        aria-hidden={!lightbox}
        onClick={() => setLightbox(null)}
        onPointerDown={(e) => {
          swipeStartRef.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipeStartRef.current === null || !lightbox || lightbox.slides.length <= 1) return;
          const dx = e.clientX - swipeStartRef.current;
          swipeStartRef.current = null;
          if (Math.abs(dx) > 48) {
            stepSlide(dx < 0 ? 1 : -1);
          }
        }}
      >
        {lightbox && (
          <>
            <div className="lb__top" onClick={(e) => e.stopPropagation()}>
              <div className="lb__t">
                {lightbox.title}
                <span className="tnum">
                  {lightbox.index + 1} / {lightbox.slides.length}
                </span>
              </div>
              <button
                type="button"
                className="lb__x"
                aria-label="Close preview"
                onClick={() => setLightbox(null)}
              >
                ×
              </button>
            </div>

            <div className="lb__stage" onClick={(e) => e.stopPropagation()}>
              {lightbox.slides.length > 1 && (
                <button
                  type="button"
                  className="lb__nav prev"
                  aria-label="Previous slide"
                  onClick={() => stepSlide(-1)}
                >
                  ←
                </button>
              )}

              <img
                src={lightbox.slides[lightbox.index]}
                alt={`${lightbox.title} ${lightbox.index + 1}`}
              />

              {lightbox.slides.length > 1 && (
                <button
                  type="button"
                  className="lb__nav next"
                  aria-label="Next slide"
                  onClick={() => stepSlide(1)}
                >
                  →
                </button>
              )}
            </div>

            <div className="lb__dots" onClick={(e) => e.stopPropagation()} aria-hidden="true">
              {lightbox.slides.map((src, i) => (
                <i key={src + i} className={i === lightbox.index ? 'on' : undefined} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
