import { useEffect, useRef, useState } from 'react';

interface PreloaderProps {
  skipCurtain?: boolean;
  onReady: () => void;
}

const LOADER_PILLS = [
  { label: 'Muhamad Rizaldhani', color: '#1F1C1C', text: '#E8E4E0', dir: 1 },
  { label: 'Web development', color: '#22304a', text: '#E8E4E0', dir: -1 },
  { label: 'App development', color: '#4a3540', text: '#E8E4E0', dir: 1 },
  { label: 'UI/UX design', color: '#7a8670', text: '#F3EEEC', dir: -1 },
  { label: 'Graphic design', color: '#a4552c', text: '#F3EEEC', dir: 1 },
  { label: 'Photography', color: '#C4B0B0', text: '#1A1818', dir: -1 },
];

export function Preloader({ skipCurtain = false, onReady }: PreloaderProps) {
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(() => {
    if (skipCurtain) return true;
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return params.get('autostart') === '1' || reduced;
  });

  const loaderRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const pillRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (gone || skipCurtain) {
      document.body.classList.add('ready');
      window.dispatchEvent(new Event('intro:ready'));
      onReady();
      return;
    }

    let raf = 0;
    let outTimer = 0;
    let goneTimer = 0;
    let lastPct = -1;
    const start = performance.now();
    const duration = 1100;

    // Drive progress bar, counter, and pill thresholds imperatively to avoid 70+ React re-renders during startup
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const pct = Math.round(eased * 100);

      if (loaderRef.current) {
        loaderRef.current.style.setProperty('--p', eased.toFixed(4));
      }
      if (pct !== lastPct) {
        lastPct = pct;
        if (countRef.current) {
          countRef.current.textContent = String(pct).padStart(3, '0');
        }
        for (let k = 0; k < LOADER_PILLS.length; k++) {
          const el = pillRefs.current[k];
          if (el && pct >= k * 12) {
            el.classList.add('on');
          }
        }
      }

      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setOut(true);
        outTimer = window.setTimeout(() => {
          document.body.classList.add('ready');
          window.dispatchEvent(new Event('intro:ready'));
          onReady();
          goneTimer = window.setTimeout(() => setGone(true), 820);
        }, 100);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(outTimer);
      clearTimeout(goneTimer);
    };
  }, [gone, skipCurtain, onReady]);

  if (gone || skipCurtain) return null;

  return (
    <div
      ref={loaderRef}
      className={`loader${out ? ' out' : ''}`}
      id="loader"
      aria-hidden="true"
      style={{ '--p': 0 } as React.CSSProperties}
    >
      <div className="ld__bg" />
      <div className="ld__stack">
        {LOADER_PILLS.map((pill, k) => (
          <div
            key={pill.label}
            ref={(el) => {
              pillRefs.current[k] = el;
            }}
            className={`ld__pill${k === 0 ? ' on' : ''}`}
            style={
              {
                '--k': k,
                '--c': pill.color,
                '--t': pill.text,
                '--dir': pill.dir,
              } as React.CSSProperties
            }
          >
            <span>{pill.label}</span>
          </div>
        ))}
      </div>
      <div className="ld__hud">
        <div className="ld__top">
          <span>
            <b>Muhamad Rizaldhani Darmawan</b> · Portfolio
          </span>
          <span>Web · App · UI/UX · Graphic design</span>
        </div>
        <div className="ld__bot">
          <p className="ld__num">
            <small>Opening up the work</small>
            <span id="ldCount" ref={countRef}>
              000
            </span>
          </p>
          <div className="ld__bar">
            <i />
          </div>
        </div>
      </div>
    </div>
  );
}
