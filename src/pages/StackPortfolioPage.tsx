import { useEffect, useRef } from 'react';
import { APP_PROJECTS, UIUX_PROJECTS, WEB_PROJECTS, type ProjectItem } from '../data/portfolioData';
import { resizeSmoothScroll } from '../utils/smoothScroll';

interface StackPortfolioPageProps {
  kind: 'web-developer' | 'app-developer' | 'ui-ux-designer';
  skipGlow?: boolean;
  onBackToDoors: () => void;
}

const PAGE_META: Record<
  StackPortfolioPageProps['kind'],
  { title: string; lead: string; projects: ProjectItem[]; device: 'monitor' | 'phone' }
> = {
  'web-developer': {
    title: 'Web Development',
    lead: 'Websites, landing pages and interactive tools, built end to end: from layout and interaction to responsive front-end, SEO and launch.',
    projects: WEB_PROJECTS,
    device: 'monitor',
  },
  'app-developer': {
    title: 'App Development',
    lead: 'Native iOS apps, designed and built end to end: from the first screen and the small interactions to the details that make an app feel at home on iPhone.',
    projects: APP_PROJECTS,
    device: 'phone',
  },
  'ui-ux-designer': {
    title: 'UI/UX Design',
    lead: 'Interfaces researched, structured and prototyped: from user flows and wireframes to polished, interactive designs ready to build.',
    projects: UIUX_PROJECTS,
    device: 'monitor',
  },
};

export function StackPortfolioPage({ kind, skipGlow = false, onBackToDoors }: StackPortfolioPageProps) {
  const { title, lead, projects, device } = PAGE_META[kind];
  const stackRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const stackEl = stackRef.current;
    if (!stackEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = Array.from(stackEl.querySelectorAll<HTMLElement>('.card'));
    const dims = cards.map((c) => c.querySelector<HTMLElement>('.card__dim'));

    // Reveal cards as they enter viewport (first card immediately visible)
    cards.forEach((c, idx) => {
      if (idx === 0 || reducedMotion) {
        c.classList.add('seen');
      } else {
        c.classList.remove('seen');
      }
    });

    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('seen');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    cards.forEach((c, idx) => {
      if (idx > 0 && !reducedMotion) revealObs.observe(c);
    });

    // Sticky card stacking scale + dim effect (batched read/write to eliminate layout thrashing)
    let scrollRaf = 0;
    let cardTops: number[] = [];
    let cardHeights: number[] = [];
    const nextTops = new Float32Array(cards.length);

    const measureCards = () => {
      cardTops = cards.map((c) => parseFloat(getComputedStyle(c).top) || 88);
      cardHeights = cards.map((c) => Math.max(1, c.offsetHeight));
    };

    const updateStackFx = () => {
      scrollRaf = 0;
      if (reducedMotion) return;
      // Read phase: measure all next cards first
      for (let i = 0; i < cards.length - 1; i++) {
        nextTops[i] = cards[i + 1].getBoundingClientRect().top;
      }
      // Write phase: apply transforms and dim overlays without triggering reflow
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const dim = dims[i];
        if (i === cards.length - 1) {
          if (card.style.transform) card.style.transform = '';
          if (dim && dim.style.opacity !== '0') dim.style.opacity = '0';
          continue;
        }
        const top = cardTops[i] || 88;
        const h = cardHeights[i] || 1;
        const p = Math.max(0, Math.min(1, (top + h - nextTops[i]) / h));
        const nextTransform = p > 0.002 ? `scale(${(1 - p * 0.06).toFixed(4)})` : '';
        if (card.style.transform !== nextTransform) card.style.transform = nextTransform;
        if (dim) {
          const nextOp = (p * 0.28).toFixed(3);
          if (dim.style.opacity !== nextOp) dim.style.opacity = nextOp;
        }
      }
    };

    const onScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(updateStackFx);
    };
    const onResize = () => {
      measureCards();
      onScroll();
    };
    measureCards();
    updateStackFx();
    resizeSmoothScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    // Smooth vertical auto-scroll for tall full-page screenshots inside monitor frames
    type PanState = {
      screen: HTMLElement;
      img: HTMLImageElement;
      pos: number;
      dir: 1 | -1;
      waitUntil: number;
      visible: boolean;
      held: boolean;
      maxPan: number;
    };

    const panItems: PanState[] = [];
    const cleanups: Array<() => void> = [];

    if (!reducedMotion) {
      const pageImgs = Array.from(stackEl.querySelectorAll<HTMLImageElement>('.mon__screen img.page'));
      pageImgs.forEach((img) => {
        const screen = img.closest<HTMLElement>('.mon__screen');
        const mon = img.closest<HTMLElement>('.mon');
        if (!screen) return;
        const state: PanState = {
          screen,
          img,
          pos: 0,
          dir: 1,
          waitUntil: performance.now() + 900,
          visible: false,
          held: false,
          maxPan: 0,
        };
        const syncMax = () => {
          state.maxPan = Math.max(0, img.offsetHeight - screen.clientHeight);
        };
        img.addEventListener('load', syncMax);
        syncMax();
        cleanups.push(() => img.removeEventListener('load', syncMax));
        panItems.push(state);
        if (mon) {
          const onEnter = () => {
            state.held = true;
          };
          const onLeave = () => {
            state.held = false;
          };
          mon.addEventListener('pointerenter', onEnter);
          mon.addEventListener('pointerleave', onLeave);
          cleanups.push(() => {
            mon.removeEventListener('pointerenter', onEnter);
            mon.removeEventListener('pointerleave', onLeave);
          });
        }
      });
    }

    const visObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const found = panItems.find((it) => it.screen === entry.target);
          if (found) {
            found.visible = entry.isIntersecting;
            if (found.visible && found.maxPan <= 8) {
              found.maxPan = Math.max(0, found.img.offsetHeight - found.screen.clientHeight);
            }
          }
        });
      },
      { threshold: 0.15 }
    );
    panItems.forEach((it) => visObs.observe(it.screen));

    let panRaf = 0;
    let lastTs = performance.now();
    const SPEED = 58; // px/sec
    const REST_MS = 1400;

    const tickPan = (ts: number) => {
      if (document.hidden) {
        lastTs = ts;
        panRaf = requestAnimationFrame(tickPan);
        return;
      }
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      for (const it of panItems) {
        if (!it.visible || it.held) continue;
        const max = it.maxPan;
        if (max <= 8 || ts < it.waitUntil) continue;

        const edgeDist = Math.min(it.pos, max - it.pos);
        const ease = 0.25 + 0.75 * Math.min(1, edgeDist / 90);
        it.pos += it.dir * SPEED * ease * dt;

        if (it.pos >= max) {
          it.pos = max;
          it.dir = -1;
          it.waitUntil = ts + REST_MS;
        } else if (it.pos <= 0) {
          it.pos = 0;
          it.dir = 1;
          it.waitUntil = ts + REST_MS;
        }
        it.img.style.transform = `translate3d(0, ${-it.pos.toFixed(2)}px, 0)`;
      }

      panRaf = requestAnimationFrame(tickPan);
    };

    if (panItems.length > 0 && !reducedMotion) {
      panRaf = requestAnimationFrame(tickPan);
    }

    return () => {
      revealObs.disconnect();
      visObs.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      if (panRaf) cancelAnimationFrame(panRaf);
      cleanups.forEach((fn) => fn());
    };
  }, [kind]);

  return (
    <main
      className={`subpage-shell sub-stack${device === 'phone' ? ' sub-stack--app' : ''}`}
      style={{ paddingTop: 'var(--nav-h, 84px)' }}
    >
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
          <h1>{title}</h1>
          <div>
            <p>{lead}</p>
            <span className="count">{String(projects.length).padStart(2, '0')} Selected Works</span>
          </div>
        </section>

        <section className="stack" id="stack" ref={stackRef} aria-label="Projects">
          {projects.map((p, idx) => (
            <article
              key={`${kind}-${p.title}`}
              className={`card${idx === 0 ? ' seen' : ''}${p.flip ? ' flip' : ''}`}
              style={{ '--i': idx } as React.CSSProperties}
              aria-labelledby={`proj-${idx}`}
            >
              <div className="card__in">
                <div className="card__info">
                  {p.icon ? (
                    <div className="app">
                      <img
                        src={p.icon}
                        alt=""
                        width={58}
                        height={58}
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                      <p className="card__meta">
                        <span className="no">{String(idx + 1).padStart(2, '0')}</span>
                        <i aria-hidden="true" />
                        <span>{p.meta}</span>
                      </p>
                    </div>
                  ) : (
                    <p className="card__meta">
                      <span className="no">{String(idx + 1).padStart(2, '0')}</span>
                      <i aria-hidden="true" />
                      <span>{p.meta}</span>
                    </p>
                  )}

                  <h2 id={`proj-${idx}`}>{p.title}</h2>
                  <p className="sub">{p.sub}</p>
                  <p className="desc">{p.desc}</p>

                  <ul className="tags">
                    {p.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>

                  {p.href ? (
                    <a className="live" href={p.href} target="_blank" rel="noopener noreferrer">
                      {p.linkLabel || 'Visit live site'}
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M7 17 17 7M8 7h9v9" />
                      </svg>
                    </a>
                  ) : p.note ? (
                    <span className="note">{p.note}</span>
                  ) : null}
                </div>

                <div className="stage" aria-hidden="true">
                  {device === 'phone' ? (
                    <div className="phone">
                      <div className="phone__body">
                        <i className="phone__btn l" style={{ top: '19%', height: '4%' }} />
                        <i className="phone__btn l" style={{ top: '26%', height: '7.5%' }} />
                        <i className="phone__btn l" style={{ top: '35%', height: '7.5%' }} />
                        <i className="phone__btn r" style={{ top: '28%', height: '11%' }} />
                        <div className="phone__screen">
                          <i className="island" />
                          <div className="sbar">
                            <span>9:41</span>
                            <span>
                              <svg viewBox="0 0 18 12" fill="currentColor">
                                <rect x="0" y="7" width="3" height="5" rx="0.8" />
                                <rect x="4.5" y="5" width="3" height="7" rx="0.8" />
                                <rect x="9" y="2.5" width="3" height="9.5" rx="0.8" />
                                <rect x="13.5" y="0" width="3" height="12" rx="0.8" />
                              </svg>
                              <svg viewBox="0 0 16 12" fill="currentColor">
                                <path d="M8 9.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm-3.6-2.1a5.4 5.4 0 0 1 7.2 0 .9.9 0 0 1-1.2 1.3 3.6 3.6 0 0 0-4.8 0 .9.9 0 1 1-1.2-1.3Zm-3-3a9.6 9.6 0 0 1 13.2 0 .9.9 0 0 1-1.2 1.3 7.8 7.8 0 0 0-10.8 0 .9.9 0 1 1-1.2-1.3Z" />
                              </svg>
                              <svg viewBox="0 0 25 12" fill="none">
                                <rect x="0.75" y="0.75" width="20.5" height="10.5" rx="2.8" stroke="currentColor" strokeWidth="1.3" opacity="0.65" />
                                <rect x="2.5" y="2.5" width="17" height="7" rx="1.4" fill="currentColor" />
                                <path d="M23 4.2v3.6a1.4 1.4 0 0 0 0-3.6Z" fill="currentColor" opacity="0.65" />
                              </svg>
                            </span>
                          </div>
                          {p.image && (
                            <img
                              src={p.image}
                              alt={p.title}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              decoding="async"
                              referrerPolicy="no-referrer"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mon">
                      <div className="mon__body">
                        <div
                          className={`mon__screen${p.scrollPage ? '' : ' vid'}`}
                          style={
                            p.aspectRatio
                              ? ({ '--ar': p.aspectRatio } as React.CSSProperties)
                              : ({ '--ar': '16 / 10' } as React.CSSProperties)
                          }
                        >
                          {p.image &&
                            (p.scrollPage ? (
                              <img
                                className="page"
                                src={p.image}
                                alt={p.title}
                                loading={idx === 0 ? 'eager' : 'lazy'}
                                decoding="async"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <img
                                src={p.image}
                                alt={p.title}
                                loading={idx === 0 ? 'eager' : 'lazy'}
                                decoding="async"
                                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                referrerPolicy="no-referrer"
                              />
                            ))}
                        </div>
                      </div>
                      <div className="mon__neck" />
                      <div className="mon__foot" />
                    </div>
                  )}
                </div>
              </div>
              <div className="card__dim" />
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
