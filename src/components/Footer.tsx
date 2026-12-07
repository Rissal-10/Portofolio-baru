import { useEffect, useRef, useState } from 'react';
import { formatClockTime, type RouteView } from '../utils/portfolioLogic';
import { scrollToTarget } from '../utils/smoothScroll';

interface FooterProps {
  onOpenContact: () => void;
  onSeeWork: () => void;
  onOpenDoor: (doorIndex: number) => void;
  onNavigateHome: (sectionId?: string) => void;
  onOpenRoute: (route: RouteView) => void;
}

export function Footer({
  onOpenContact,
  onSeeWork,
  onOpenDoor,
  onNavigateHome,
  onOpenRoute,
}: FooterProps) {
  const [clock, setClock] = useState(() => {
    const d = new Date();
    return { time: formatClockTime(d), year: d.getFullYear() };
  });
  const [showTop, setShowTop] = useState(false);

  const footerRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const totopRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      const time = formatClockTime(d);
      const year = d.getFullYear();
      setClock((prev) => (prev.time === time && prev.year === year ? prev : { time, year }));
    }, 15000);
    return () => clearInterval(id);
  }, []);

  // Auto-fit full-width background wordmark cleanly edge-to-edge without overflow
  useEffect(() => {
    const footer = footerRef.current;
    const word = wordRef.current;
    if (!footer || !word) return;

    let fitRaf = 0;
    let lastClientW = -1;
    let lastMode = '';

    const fit = (force = false) => {
      fitRaf = 0;
      const cw = footer.clientWidth;
      const modeKey = window.innerWidth < 768 ? 'short' : 'full';
      if (!force && cw === lastClientW && modeKey === lastMode) return;
      lastClientW = cw;
      lastMode = modeKey;

      const span = word.querySelector<HTMLElement>(`.${modeKey}`);
      if (!span) return;
      word.style.setProperty('--wf', '100px');
      const sw = span.getBoundingClientRect().width;
      const avail = cw * 0.96;
      if (sw > 0 && avail > 0) {
        word.style.setProperty('--wf', `${Math.max(40, (100 * avail) / sw).toFixed(1)}px`);
      }
    };

    const scheduleFit = (force = false) => {
      if (fitRaf) cancelAnimationFrame(fitRaf);
      fitRaf = requestAnimationFrame(() => fit(force));
    };

    fit(true);
    document.fonts?.ready.then(() => scheduleFit(true)).catch(() => {});
    const ro = new ResizeObserver(() => scheduleFit(false));
    ro.observe(footer);
    return () => {
      cancelAnimationFrame(fitRaf);
      ro.disconnect();
    };
  }, []);

  // Imperatively drive back-to-top scroll ring progress & dark contrast with zero scroll-time layout queries
  useEffect(() => {
    let raf = 0;
    let resizeRaf = 0;
    let lastShow = false;
    let maxScroll = 1;
    let footerDocTop = Infinity;
    let winH = window.innerHeight;
    let isDarkMode = document.documentElement.dataset.mode === 'dark';

    const measure = () => {
      winH = window.innerHeight;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - winH);
      const f = footerRef.current;
      footerDocTop = f ? f.getBoundingClientRect().top + window.scrollY : Infinity;
    };

    const update = () => {
      raf = 0;
      const sy = window.scrollY;
      const ratio = Math.min(1, Math.max(0, sy / maxScroll));
      const nextShow = sy > 360;
      if (nextShow !== lastShow) {
        lastShow = nextShow;
        setShowTop(nextShow);
      }

      const btn = totopRef.current;
      if (btn) {
        btn.style.setProperty('--p', ratio.toFixed(4));
        const overFooter = footerDocTop - sy < winH - 40;
        if (isDarkMode || overFooter) {
          btn.dataset.on = 'dark';
        } else {
          delete btn.dataset.on;
        }
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        measure();
        schedule();
      });
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    if (footerRef.current) ro.observe(footerRef.current);

    const mo = new MutationObserver(() => {
      isDarkMode = document.documentElement.dataset.mode === 'dark';
      schedule();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

    measure();
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <>
      <div className="sfw">
        <footer className="sf" id="contact-footer" ref={footerRef} aria-labelledby="sfTitle">
          <div className="sf__in">
            <p className="sf__eye">
              <i />
              Available for new work
            </p>
            <h2 className="sf__h" id="sfTitle">
              Need something built?<span>Let&apos;s make it happen.</span>
            </h2>
            <p className="sf__p">
              I&apos;m available for freelance work: websites, apps, interfaces and visual content.
              Tell me what you need and I&apos;ll get back to you within a day.
            </p>
            <div className="sf__cta">
              <button type="button" className="sf__btn" onClick={onOpenContact}>
                Hire me{' '}
                <b>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </b>
              </button>
              <button type="button" className="sf__ghost" onClick={onSeeWork}>
                See my work
              </button>
            </div>

            <div className="sf__cols">
              <div>
                <h3>Work</h3>
                <ul className="work">
                  <li>
                    <a
                      href="/web-developer/"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenDoor(0);
                      }}
                    >
                      Web Development
                    </a>
                  </li>
                  <li>
                    <a
                      href="/app-developer/"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenDoor(1);
                      }}
                    >
                      App Development
                    </a>
                  </li>
                  <li>
                    <a
                      href="/ui-ux-designer/"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenDoor(2);
                      }}
                    >
                      UI/UX Design
                    </a>
                  </li>
                  <li>
                    <a
                      href="/graphic-designer/"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenDoor(3);
                      }}
                    >
                      Graphic Design
                    </a>
                  </li>
                  <li>
                    <a
                      href="/photographer/"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenDoor(4);
                      }}
                    >
                      Photography
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3>Navigate</h3>
                <ul>
                  <li>
                    <a
                      href="/home"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateHome('home');
                      }}
                    >
                      Home
                    </a>
                  </li>
                  <li>
                    <a
                      href="/home#about"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateHome('about');
                      }}
                    >
                      My story
                    </a>
                  </li>
                  <li>
                    <button type="button" onClick={onOpenContact}>
                      Contact
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3>Status</h3>
                <ul>
                  <li className="st">Available for work</li>
                  <li className="st">Remote-first, worldwide</li>
                  <li className="st">
                    Local time <span className="tnum">{clock.time}</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="sf__bot">
              <span>
                © {clock.year} Muhamad Rizaldhani Darmawan. Designed and built by Rizaldhani.
              </span>
              <span className="sf__legal">
                <a
                  href="/legal/"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenRoute('legal');
                  }}
                >
                  Privacy &amp; credits
                </a>
              </span>
              <button type="button" onClick={() => onNavigateHome('home')}>
                Back to top ↑
              </button>
            </div>
          </div>

          <p className="sf__word" ref={wordRef} aria-hidden="true">
            <span className="full">Rizaldhani Darmawan</span>
            <span className="short">Rizaldhani</span>
          </p>
        </footer>
      </div>

      <button
        type="button"
        ref={totopRef}
        className={`totop${showTop ? ' show' : ''}`}
        aria-label="Back to top"
        style={{ '--len': 150.8 } as React.CSSProperties}
        onClick={() => scrollToTarget(0, { duration: 1.15 })}
      >
        <svg className="ring" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" />
        </svg>
        <svg
          className="ar"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
        <span className="lbl">Back to top</span>
      </button>
    </>
  );
}
