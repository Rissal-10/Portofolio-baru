import { useEffect, useRef, useState } from 'react';
import { PHOTO_ITEMS } from '../data/portfolioData';

interface PhotographyPageProps {
  onBackToDoors: () => void;
}

export function PhotographyPage({ onBackToDoors }: PhotographyPageProps) {
  const skyRef = useRef<HTMLCanvasElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);

  // Starfield sky background
  useEffect(() => {
    const cv = skyRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = 0; i < 140; i++) {
        const x = ((i * 7919) % 1000) / 1000 * window.innerWidth;
        const y = ((i * 6271) % 1000) / 1000 * window.innerHeight;
        const r = (i % 3 === 0 ? 1.4 : 0.8);
        const a = 0.15 + ((i * 17) % 10) * 0.05;
        ctx.fillStyle = `rgba(232,228,224,${a})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIdx === null) {
        if (e.key === 'Escape') onBackToDoors();
        return;
      }
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) => (i === null ? null : (i - 1 + PHOTO_ITEMS.length) % PHOTO_ITEMS.length));
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % PHOTO_ITEMS.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, onBackToDoors]);

  return (
    <main className="sub-photo" id="wallMain">
      <h1 className="sr-only">Photography by Rishi</h1>
      <canvas className="sky" id="sky" ref={skyRef} aria-hidden="true" />

      <div
        className={`wall${dragging ? ' drag' : ''}`}
        id="wall"
        ref={wallRef}
        role="region"
        aria-label="Photos floating in the dark. Drag to pan around, click any photo to open it."
        onPointerDown={(e) => {
          dragRef.current = {
            sx: e.clientX,
            sy: e.clientY,
            ox: offset.x,
            oy: offset.y,
            moved: false,
          };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const dx = e.clientX - dragRef.current.sx;
          const dy = e.clientY - dragRef.current.sy;
          if (Math.hypot(dx, dy) > 6) dragRef.current.moved = true;
          setOffset({ x: dragRef.current.ox + dx, y: dragRef.current.oy + dy });
        }}
        onPointerUp={() => {
          setDragging(false);
          setTimeout(() => {
            dragRef.current = null;
          }, 0);
        }}
        onWheel={(e) => {
          setOffset((o) => ({ x: o.x - e.deltaX * 0.7, y: o.y - e.deltaY * 0.7 }));
        }}
      >
        <div
          className="space"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '24px',
            padding: '96px 48px 120px',
            width: 'max(100vw, 1600px)',
          }}
        >
          {PHOTO_ITEMS.map((ph, idx) => (
            <button
              key={ph.id}
              type="button"
              onClick={() => {
                if (dragRef.current?.moved) return;
                setLightboxIdx(idx);
              }}
              style={{
                borderRadius: '14px',
                overflow: 'hidden',
                background: '#121111',
                border: '1px solid rgba(232,228,224,0.1)',
                aspectRatio: `${ph.w} / ${ph.h}`,
                transition: 'transform 0.35s cubic-bezier(.16,1,.3,1)',
              }}
              aria-label={`Open ${ph.category} photograph ${idx + 1}`}
            >
              <img
                src={ph.src}
                alt={ph.alt}
                loading="lazy"
                decoding="async"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                referrerPolicy="no-referrer"
              />
            </button>
          ))}
        </div>
      </div>

      <div className="bar">
        <button type="button" className="chip" id="back" style={{ minHeight: 44 }} onClick={onBackToDoors}>
          ← Back to the doors
        </button>
        <span className="chip chip--title">Photography</span>
      </div>

      <div className="chip hint" id="hint" aria-hidden="true">
        Drag in any direction
      </div>

      {lightboxIdx !== null && (
        <div
          className="lb"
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
              setLightboxIdx((i) => (i === null ? 0 : (i - 1 + PHOTO_ITEMS.length) % PHOTO_ITEMS.length));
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
