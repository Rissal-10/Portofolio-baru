import { useEffect, useState } from 'react';
import { formatClockTime, type RouteView } from '../utils/portfolioLogic';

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
  const [now, setNow] = useState(() => new Date());
  const [scrollRatio, setScrollRatio] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      setScrollRatio(ratio);
      setShowTop(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dashOffset = 150.8 * (1 - scrollRatio);

  return (
    <>
      <div className="sfw">
      <footer className="sf" id="contact-footer" aria-labelledby="sfTitle">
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
                  Local time <span className="tnum">{formatClockTime(now)}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="sf__bot">
            <span>© {now.getFullYear()} Rishi Thakor. Designed and built by Rishi.</span>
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
      </footer>
      </div>

      <button
        type="button"
        className={`totop${showTop ? ' show' : ''}`}
        aria-label="Back to top"
        style={{ '--p': scrollRatio, '--len': 150.8 } as React.CSSProperties}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <svg className="ring" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" style={{ strokeDashoffset: dashOffset }} />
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
