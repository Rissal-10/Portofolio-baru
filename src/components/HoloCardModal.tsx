import { useEffect, useRef, useState } from 'react';

interface HoloCardModalProps {
  open: boolean;
  onClose: () => void;
}

export function HoloCardModal({ open, onClose }: HoloCardModalProps) {
  const [loaded, setLoaded] = useState(false);
  const [pct, setPct] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [live, setLive] = useState(false);

  const liteRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const downPtRef = useRef<[number, number] | null>(null);

  useEffect(() => {
    if (!open) {
      setFlipped(false);
      setLive(false);
      return;
    }

    let cancelled = false;
    setLoaded(false);
    setPct(12);

    const imgs = [
      '/card/win_bg.webp',
      '/assets/aistudio/WhatsApp_Image_2024-10-14_at_21.28.47_520f2820-Photoroom_f825c281.png',
      '/card/plate.webp',
      '/card/back.webp',
    ];
    let doneCount = 0;

    const preload = imgs.map(
      (src) =>
        new Promise<void>((resolve) => {
          const im = new Image();
          im.onload = im.onerror = () => {
            doneCount++;
            if (!cancelled) setPct(Math.min(96, Math.round((doneCount / imgs.length) * 90)));
            resolve();
          };
          im.src = src;
        })
    );

    const minDelay = new Promise<void>((resolve) => setTimeout(resolve, 350));

    Promise.all([...preload, minDelay]).then(() => {
      if (cancelled) return;
      setPct(100);
      setTimeout(() => {
        if (!cancelled) {
          setLoaded(true);
          setTimeout(() => cardRef.current?.focus({ preventScroll: true }), 120);
        }
      }, 150);
    });

    return () => {
      cancelled = true;
    };
  }, [open]);

  // Escape & Tab trap
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // 3D tilt animation loop
  useEffect(() => {
    if (!open || !loaded) return;
    const lite = liteRef.current;
    const hc = cardRef.current;
    if (!lite || !hc) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const RX = 11;
    const RY = 14;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let held = false;
    let isLive = false;
    let raf = 0;
    let lastTs = 0;
    const t0 = performance.now();

    const clamp = (v: number) => Math.max(-1, Math.min(1, v));

    const step = (now: number) => {
      if (!document.hidden) {
        const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 1 / 60;
        lastTs = now;
        const k = 1 - Math.pow(1 - 0.12, dt * 60);
        const sway = held || reduced ? 0 : 1;
        const t = (now - t0) / 1000;
        cx += (tx + sway * Math.sin(t * 0.62) * 0.34 - cx) * k;
        cy += (ty + sway * Math.sin(t * 0.47 + 1.1) * 0.22 - cy) * k;
        hc.style.setProperty('--px', cx.toFixed(4));
        hc.style.setProperty('--py', cy.toFixed(4));
        hc.style.setProperty('--ry', `${(cx * RY).toFixed(2)}deg`);
        hc.style.setProperty('--rx', `${(-cy * RX).toFixed(2)}deg`);
        hc.style.setProperty('--lift', Math.min(1, Math.hypot(cx, cy) * 1.3).toFixed(3));
      } else {
        lastTs = 0;
      }
      raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      const r = hc.getBoundingClientRect();
      if (!r.width) return;
      const u = (e.clientX - r.left) / r.width;
      const v = (e.clientY - r.top) / r.height;
      if (u < -0.4 || u > 1.4 || v < -0.35 || v > 1.35) {
        held = false;
        tx = 0;
        ty = 0;
        return;
      }
      held = true;
      if (!isLive) {
        isLive = true;
        setLive(true);
      }
      tx = clamp((u - 0.5) * 2);
      ty = clamp((v - 0.5) * 2);
    };

    const onLeave = () => {
      held = false;
      tx = 0;
      ty = 0;
    };

    lite.addEventListener('pointermove', onMove, { passive: true });
    lite.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      lite.removeEventListener('pointermove', onMove);
      lite.removeEventListener('pointerleave', onLeave);
    };
  }, [open, loaded]);

  if (!open) return null;

  return (
    <div
      className="holo on"
      id="holo"
      role="dialog"
      aria-modal="true"
      aria-label="Muhamad Rizaldhani Darmawan's ability card"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`holo__ld${loaded ? ' out' : ''}`} id="holoLd" aria-hidden={loaded}>
        <div className="cl" aria-hidden="true">
          <p className="cl__name">Muhamad Rizaldhani Darmawan</p>
          <div className="cl__line">
            <i />
          </div>
          <p className="cl__row">
            <span>Loading the card</span>
            <b id="holoPct" className="tnum">
              {pct}%
            </b>
          </p>
        </div>
      </div>

      <div
        className={`holo__lite${loaded ? ' in' : ''}`}
        id="holoLite"
        ref={liteRef}
        hidden={!loaded}
      >
        <button
          type="button"
          className={`hc${flipped ? ' flip' : ''}${live ? ' live' : ''}`}
          id="hc"
          ref={cardRef}
          aria-label="Flip the card"
          aria-pressed={flipped}
          onPointerDown={(e) => {
            downPtRef.current = [e.clientX, e.clientY];
          }}
          onPointerUp={(e) => {
            if (
              downPtRef.current &&
              Math.hypot(e.clientX - downPtRef.current[0], e.clientY - downPtRef.current[1]) < 9
            ) {
              setFlipped((f) => !f);
            }
            downPtRef.current = null;
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
        >
          <i className="hc__aura" />
          <span className="hc__in">
            <span className="hc__face hc__front">
              <span className="hc__win">
                <img className="hc__bg" src="/card/win_bg.webp" alt="" decoding="async" />
                <img
                  className="hc__sub"
                  src="/assets/aistudio/WhatsApp_Image_2024-10-14_at_21.28.47_520f2820-Photoroom_f825c281.png"
                  alt=""
                  decoding="async"
                />
                <i className="hc__wsh" />
              </span>
              <img
                className="hc__plate"
                src="/card/plate.webp"
                alt="Muhamad Rizaldhani Darmawan's ability card: web development 90, UI/UX design 85, graphic design 85, app development 75."
                decoding="async"
              />
              <span className="hc__name" aria-hidden="true">
                Muhamad Rizaldhani Darmawan
              </span>
              <i className="hc__foil" />
              <i className="hc__sheen" />
              <i className="hc__glare" />
              <i className="hc__rim" />
            </span>
            <span className="hc__face hc__back">
              <img className="hc__backimg" src="/card/back.webp" alt="" decoding="async" />
              <i className="hc__foil" />
              <i className="hc__glare" />
              <i className="hc__rim" />
            </span>
          </span>
        </button>
        <p className="hc__hint">
          <span className="hc__hm">Move across the card</span>
          <span className="hc__ht">Tilt or drag it</span> · tap to flip
        </p>
      </div>

      <button type="button" className="holo__x" id="holoClose" ref={closeBtnRef} onClick={onClose}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
        Close
      </button>
    </div>
  );
}
