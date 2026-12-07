import { useEffect, useMemo, useRef, useState } from 'react';
import { PHOTO_ITEMS } from '../data/portfolioData';
import { buildPhotoWallLayout } from '../utils/portfolioLogic';

interface PhotographyPageProps {
  onBackToDoors: () => void;
}

export function PhotographyPage({ onBackToDoors }: PhotographyPageProps) {
  const skyRef = useRef<HTMLCanvasElement>(null);
  const cellRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [dragging, setDragging] = useState(false);
  const [hintGone, setHintGone] = useState(false);
  const [loadedIds, setLoadedIds] = useState<Record<number, boolean>>({});
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const lightboxOpenRef = useRef(false);
  lightboxOpenRef.current = lightboxIdx !== null;

  const layout = useMemo(
    () => buildPhotoWallLayout(PHOTO_ITEMS, viewport.w, viewport.h),
    [viewport.w, viewport.h]
  );

  const camRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    dragging: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    moved: false,
  });

  // Track viewport size for responsive row packing
  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Starfield sky + 60fps infinite tiled camera loop
  useEffect(() => {
    const cv = skyRef.current;
    const ctx = cv?.getContext('2d') || null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stars = Array.from({ length: 165 }, (_, i) => ({
      x: ((i * 7919) % 1000) / 1000,
      y: ((i * 6271) % 1000) / 1000,
      r: i % 5 === 0 ? 1.5 : i % 2 === 0 ? 1.0 : 0.65,
      baseA: 0.14 + ((i * 17) % 10) * 0.045,
      phase: (i * 1.37) % (Math.PI * 2),
      speed: 0.4 + (i % 5) * 0.25,
    }));

    const sizeSky = () => {
      if (!cv || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeSky();
    window.addEventListener('resize', sizeSky);

    let rafId = 0;
    let lastTs = 0;
    const marginX = 380;
    const marginY = 380;

    const tick = (now: number) => {
      if (document.hidden || lightboxOpenRef.current) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 1 / 60;
      lastTs = now;
      const scale60 = dt * 60;
      const cam = camRef.current;

      if (!cam.dragging) {
        cam.x += cam.vx * scale60;
        cam.y += cam.vy * scale60;
        const damp = Math.pow(0.93, scale60);
        cam.vx *= damp;
        cam.vy *= damp;
        if (Math.abs(cam.vx) < 0.02) cam.vx = 0;
        if (Math.abs(cam.vy) < 0.02) cam.vy = 0;

        // Subtle ambient drift when idle (frame-rate independent)
        if (!reducedMotion && cam.vx === 0 && cam.vy === 0) {
          cam.x -= 0.18 * scale60;
          cam.y -= 0.09 * scale60;
        }
      }

      // Position each cell with seamless modular wrapping
      const { tileW, tileH, cells } = layout;
      for (let i = 0; i < cells.length; i++) {
        const el = cellRefs.current[i];
        if (!el) continue;
        const c = cells[i];
        const sx = ((((c.x + cam.x + marginX) % tileW) + tileW) % tileW) - marginX;
        const sy = ((((c.y + cam.y + marginY) % tileH) + tileH) % tileH) - marginY;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      }

      // Render starfield with subtle parallax
      if (cv && ctx) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        const px = cam.x * 0.08;
        const py = cam.y * 0.08;
        const t = now * 0.001;

        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const x = (((s.x * w + px) % w) + w) % w;
          const y = (((s.y * h + py) % h) + h) % h;
          const twinkle = reducedMotion ? 1 : 0.72 + 0.28 * Math.sin(t * s.speed + s.phase);
          ctx.fillStyle = `rgba(232,228,224,${(s.baseA * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', sizeSky);
      cancelAnimationFrame(rafId);
    };
  }, [layout]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIdx === null) {
        if (e.key === 'Escape') onBackToDoors();
        if (e.key === 'ArrowLeft') camRef.current.vx += 14;
        if (e.key === 'ArrowRight') camRef.current.vx -= 14;
        if (e.key === 'ArrowUp') camRef.current.vy += 14;
        if (e.key === 'ArrowDown') camRef.current.vy -= 14;
        return;
      }
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + PHOTO_ITEMS.length) % PHOTO_ITEMS.length
        );
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % PHOTO_ITEMS.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, onBackToDoors]);

  const markLoaded = (id: number) => {
    setLoadedIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <main className="sub-photo" id="wallMain">
      <h1 className="sr-only">Photography by Muhamad Rizaldhani Darmawan</h1>
      <canvas className="sky" id="sky" ref={skyRef} aria-hidden="true" />

      <div
        className={`wall${dragging ? ' drag' : ''}`}
        id="wall"
        role="region"
        aria-label="Photos floating in the dark. Drag to pan around, click any photo to open it."
        onPointerDown={(e) => {
          const cam = camRef.current;
          cam.dragging = true;
          cam.pointerId = e.pointerId;
          cam.lastX = e.clientX;
          cam.lastY = e.clientY;
          cam.moved = false;
          cam.vx = 0;
          cam.vy = 0;
          setDragging(true);
        }}
        onPointerMove={(e) => {
          const cam = camRef.current;
          if (!cam.dragging || e.pointerId !== cam.pointerId) return;
          const dx = e.clientX - cam.lastX;
          const dy = e.clientY - cam.lastY;
          if (Math.hypot(dx, dy) > 4) {
            cam.moved = true;
            if (!hintGone) setHintGone(true);
          }
          cam.x += dx;
          cam.y += dy;
          cam.vx = dx * 0.65;
          cam.vy = dy * 0.65;
          cam.lastX = e.clientX;
          cam.lastY = e.clientY;
        }}
        onPointerUp={() => {
          camRef.current.dragging = false;
          setDragging(false);
        }}
        onPointerCancel={() => {
          camRef.current.dragging = false;
          setDragging(false);
        }}
        onWheel={(e) => {
          camRef.current.vx -= e.deltaX * 0.16;
          camRef.current.vy -= e.deltaY * 0.16;
          if (!hintGone) setHintGone(true);
        }}
      >
        <div className="space">
          {layout.cells.map((cell, i) => {
            const ph = PHOTO_ITEMS[cell.photoIndex];
            const isLoaded = Boolean(loadedIds[ph.id]);
            return (
              <div
                key={ph.id}
                ref={(el) => {
                  cellRefs.current[i] = el;
                }}
                className="cell"
                style={{ width: `${cell.w}px`, height: `${cell.h}px` }}
              >
                <div
                  className="fl"
                  style={
                    {
                      '--fx': `${cell.fx.toFixed(1)}px`,
                      '--fy': `${cell.fy.toFixed(1)}px`,
                      '--fr': `${cell.fr.toFixed(2)}deg`,
                      '--fd': `${cell.fd}s`,
                      '--fdl': `${cell.fdl.toFixed(1)}s`,
                    } as React.CSSProperties
                  }
                >
                  <button
                    type="button"
                    className="ph"
                    style={{ '--z': cell.z } as React.CSSProperties}
                    aria-label={`Open ${ph.category} photograph ${cell.photoIndex + 1}`}
                    onClick={() => {
                      if (camRef.current.moved) return;
                      setLightboxIdx(cell.photoIndex);
                    }}
                  >
                    <img
                      src={ph.src}
                      alt={ph.alt}
                      className={isLoaded ? 'ok' : undefined}
                      loading={i < 12 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      ref={(img) => {
                        if (img && img.complete && img.naturalWidth > 0 && !isLoaded) {
                          markLoaded(ph.id);
                        }
                      }}
                      onLoad={() => markLoaded(ph.id)}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bar">
        <button
          type="button"
          className="chip"
          id="back"
          style={{ minHeight: 44 }}
          onClick={onBackToDoors}
        >
          ← Back to the doors
        </button>
        <span className="chip chip--title">
          Photography <small>{PHOTO_ITEMS.length} frames</small>
        </span>
      </div>

      <div className={`chip hint${hintGone ? ' gone' : ''}`} id="hint" aria-hidden="true">
        Drag in any direction
      </div>

      {lightboxIdx !== null && (
        <div
          className="lb open"
          id="lb"
          role="dialog"
          aria-modal="true"
          aria-label="Photo"
          onClick={() => setLightboxIdx(null)}
        >
          <img
            id="lbImg"
            src={PHOTO_ITEMS[lightboxIdx].src}
            alt={PHOTO_ITEMS[lightboxIdx].alt}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className="chip lb__close"
            id="lbClose"
            onClick={() => setLightboxIdx(null)}
          >
            Close
          </button>
          <button
            type="button"
            className="chip lb__nav lb__nav--p"
            id="lbPrev"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) =>
                i === null ? 0 : (i - 1 + PHOTO_ITEMS.length) % PHOTO_ITEMS.length
              );
            }}
          >
            ←
          </button>
          <button
            type="button"
            className="chip lb__nav lb__nav--n"
            id="lbNext"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) => (i === null ? 0 : (i + 1) % PHOTO_ITEMS.length));
            }}
          >
            →
          </button>
          <span className="chip lb__count tnum" id="lbCount">
            {PHOTO_ITEMS[lightboxIdx].category} · {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
            {PHOTO_ITEMS.length}
          </span>
        </div>
      )}
    </main>
  );
}
