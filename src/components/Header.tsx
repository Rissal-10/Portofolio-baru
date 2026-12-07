import { useEffect, useRef, useState } from 'react';
import { formatClockDate, formatClockTime, type RouteView } from '../utils/portfolioLogic';

interface HeaderProps {
  currentView: RouteView;
  away?: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onOpenDoor: (doorIndex: number) => void;
  onOpenContact: () => void;
  onPreloadDoor?: (doorIndex: number) => void;
  onPreloadContact?: () => void;
}

const NAV_ITEMS: Array<{ label: string; action: { type: 'home' } | { type: 'door'; index: number; slug: RouteView } | { type: 'story' } | { type: 'contact' } }> = [
  { label: 'Home', action: { type: 'home' } },
  { label: 'Web Development', action: { type: 'door', index: 0, slug: 'web-developer' } },
  { label: 'App Development', action: { type: 'door', index: 1, slug: 'app-developer' } },
  { label: 'UI/UX Design', action: { type: 'door', index: 2, slug: 'ui-ux-designer' } },
  { label: 'Graphic Design', action: { type: 'door', index: 3, slug: 'graphic-designer' } },
  { label: 'My story', action: { type: 'story' } },
  { label: 'Contact', action: { type: 'contact' } },
];

export function Header({
  currentView,
  away = false,
  onNavigateHome,
  onOpenDoor,
  onOpenContact,
  onPreloadDoor,
  onPreloadContact,
}: HeaderProps) {
  const hdrRef = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [clock, setClock] = useState(() => {
    const d = new Date();
    return { time: formatClockTime(d), date: formatClockDate(d) };
  });

  useEffect(() => {
    let last = window.scrollY > 24;
    setStuck(last);
    const onScroll = () => {
      const next = window.scrollY > 24;
      if (next !== last) {
        last = next;
        setStuck(next);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = hdrRef.current;
    if (!el) return;
    let rafId = 0;
    let lastH = -1;
    const syncH = () => {
      rafId = 0;
      const h = el.offsetHeight || 72;
      if (h === lastH) return;
      lastH = h;
      document.documentElement.style.setProperty('--nav-h', `${h}px`);
      document.documentElement.style.setProperty('--hdr-h', `${h}px`);
    };
    const scheduleSync = () => {
      if (!rafId) rafId = requestAnimationFrame(syncH);
    };
    syncH();
    const ro = new ResizeObserver(scheduleSync);
    ro.observe(el);
    window.addEventListener('resize', scheduleSync, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', scheduleSync);
    };
  }, []);

  // Only re-render when the displayed minute actually changes (instead of every 1s)
  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      const time = formatClockTime(d);
      const date = formatClockDate(d);
      setClock((prev) => (prev.time === time && prev.date === date ? prev : { time, date }));
    }, 10000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleAction = (item: (typeof NAV_ITEMS)[number]) => {
    setMenuOpen(false);
    if (item.action.type === 'home') {
      onNavigateHome('home');
    } else if (item.action.type === 'door') {
      if (currentView === 'home') {
        onOpenDoor(item.action.index);
      } else {
        onOpenDoor(item.action.index);
      }
    } else if (item.action.type === 'story') {
      onNavigateHome('about');
    } else {
      onOpenContact();
    }
  };

  const timeStr = clock.time;
  const dateStr = clock.date;

  return (
    <>
      <header ref={hdrRef} className={`hdr rv${stuck ? ' stuck' : ''}${away ? ' away' : ''}`}>
        <div className="shell hdr__in">
          <nav aria-label="Primary">
            <ul className="nav">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  (item.action.type === 'home' && currentView === 'home') ||
                  (item.action.type === 'door' && currentView === item.action.slug);
                const handlePreload = () => {
                  if (item.action.type === 'door') onPreloadDoor?.(item.action.index);
                  else if (item.action.type === 'contact') onPreloadContact?.();
                };
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      onPointerEnter={handlePreload}
                      onFocus={handlePreload}
                      onClick={() => handleAction(item)}
                      aria-current={isActive ? 'page' : undefined}
                      style={
                        isActive
                          ? { textDecoration: 'underline', textUnderlineOffset: '6px' }
                          : undefined
                      }
                    >
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hdr__right">
            <div className="chip clock" aria-label="Local time">
              <span className="clock__lbl">Local time</span>
              <span className="clock__time tnum" data-time>
                {timeStr}
              </span>
              <span className="clock__sep" aria-hidden="true">
                •
              </span>
              <span className="clock__date" data-date>
                {dateStr}
              </span>
            </div>

            <button
              className="chip menu-btn"
              id="menuBtn"
              aria-label="Menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="navm"
              style={{ minHeight: 44, minWidth: 44 }}
              onClick={() => setMenuOpen(true)}
            >
              <span>
                <svg
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <span className="word">Menu</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        className={`navm${menuOpen ? ' open' : ''}`}
        id="navm"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!menuOpen}
      >
        <div className="shell navm__top">
          <span className="brand">Muhamad Rizaldhani Darmawan</span>
          <button
            className="close-btn"
            id="navClose"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 4l16 16M20 4 4 20" />
            </svg>
            Close
          </button>
        </div>
        <nav className="shell navm__nav" aria-label="Mobile navigation">
          <ul id="navList">
            {NAV_ITEMS.map((item, idx) => (
              <li key={item.label}>
                <button
                  className="navm__item"
                  style={{ '--d': `${idx * 45 + 80}ms` } as React.CSSProperties}
                  onClick={() => handleAction(item)}
                >
                  <small>0{idx + 1}</small>
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="shell navm__bot">
          <span>
            Local time<span data-navtime> — {timeStr}</span>
          </span>
          <button
            id="navStart"
            style={{ minHeight: 44 }}
            onClick={() => {
              setMenuOpen(false);
              onOpenContact();
            }}
          >
            Hire me →
          </button>
        </div>
      </div>
    </>
  );
}
