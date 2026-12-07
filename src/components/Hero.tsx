import { useEffect, useRef, useState } from 'react';
import { SKILLS, formatCalendarCounter } from '../utils/portfolioLogic';

interface HeroProps {
  ready: boolean;
  onOpenHolo: () => void;
  onOpenContact: () => void;
  onSeeWork: () => void;
}

export function Hero({ ready, onOpenHolo, onOpenContact, onSeeWork }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const heroInViewRef = useRef(true);
  const figRef = useRef<HTMLDivElement>(null);
  const figImgRef = useRef<HTMLImageElement>(null);
  const figCanvasRef = useRef<HTMLCanvasElement>(null);

  const calRef = useRef<HTMLSpanElement>(null);
  const leafRef = useRef<HTMLSpanElement>(null);
  const faceRef = useRef<HTMLSpanElement>(null);
  const underRef = useRef<HTMLSpanElement>(null);

  const [skillIndex, setSkillIndex] = useState(0);
  const [ringsCount, setRingsCount] = useState(14);
  const [calW, setCalW] = useState('14.2em');

  // Track whether Hero is visible so off-screen flip animations and pointermove reads pause completely
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        heroInViewRef.current = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(heroEl);
    return () => io.disconnect();
  }, []);

  // Measure longest skill string and compute spiral calendar width + ring count
  useEffect(() => {
    const cal = calRef.current;
    if (!cal) return;

    const measure = () => {
      const h1 = cal.closest('.h1');
      const fs = parseFloat(getComputedStyle(cal).fontSize) || 56;
      const measureEl = cal.querySelector('.cal__measure') as HTMLElement | null;
      if (!measureEl) return;

      let maxW = 0;
      for (const sk of SKILLS) {
        measureEl.textContent = sk;
        const w = measureEl.getBoundingClientRect().width;
        if (w > maxW) maxW = w;
      }
      const wEm = (maxW / fs) + 1.55;
      setCalW(`${wEm.toFixed(3)}em`);

      if (h1) {
        const avail = h1.getBoundingClientRect().width - fs * 0.25;
        const need = wEm * fs;
        if (need > avail && avail > 0) {
          cal.style.fontSize = `${(fs * avail / need).toFixed(2)}px`;
        } else {
          cal.style.removeProperty('font-size');
        }
      }
      const count = Math.max(5, Math.round((wEm - 0.64) / 0.7) + 1);
      setRingsCount(count);
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // 3D flip-calendar animation loop
  useEffect(() => {
    if (!ready) return;
    const leaf = leafRef.current;
    const face = faceRef.current;
    const under = underRef.current;
    if (!leaf || !face || !under) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = 0;
    let timer = 0;
    let active = true;

    const flip = () => {
      if (!active) return;
      if (document.hidden || !heroInViewRef.current) {
        timer = window.setTimeout(flip, 700);
        return;
      }
      const next = (current + 1) % SKILLS.length;
      if (reduced) {
        current = next;
        setSkillIndex(current);
        timer = window.setTimeout(flip, 2900);
        return;
      }

      const FLIP = 1050;
      const HOLD = 2200;
      const timing: KeyframeAnimationOptions = {
        duration: FLIP,
        easing: 'cubic-bezier(.5,.05,.2,1)',
        fill: 'forwards',
      };

      face.animate(
        [
          { opacity: 1 },
          { opacity: 1, offset: 0.285 },
          { opacity: 0, offset: 0.295 },
          { opacity: 0 },
        ],
        { duration: FLIP, easing: 'linear', fill: 'forwards' }
      );

      leaf.querySelector('.cal__rear')?.animate(
        [
          { filter: 'brightness(1)' },
          { filter: 'brightness(1.02)', offset: 0.29 },
          { filter: 'brightness(.96)', offset: 0.45 },
          { filter: 'brightness(.9)' },
        ],
        { duration: FLIP, easing: 'linear', fill: 'forwards' }
      );

      const anim = leaf.animate(
        [
          { transform: 'translateZ(.004em) rotateX(0deg)' },
          { transform: 'translateZ(.004em) rotateX(352deg)' },
        ],
        timing
      );

      face.querySelector('.cal__shade')?.animate(
        [
          { opacity: 0 },
          { opacity: 0.45, offset: 0.2 },
          { opacity: 0, offset: 0.275 },
          { opacity: 0 },
        ],
        { duration: FLIP, easing: 'linear', fill: 'forwards' }
      );

      under.querySelector('.cal__shade')?.animate(
        [{ opacity: 0.7 }, { opacity: 0 }],
        { duration: FLIP * 0.9, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }
      );

      anim.onfinish = () => {
        if (!active) return;
        current = next;
        setSkillIndex(current);
        leaf.getAnimations({ subtree: true }).forEach((a) => a.cancel());
        under.querySelector('.cal__shade')?.getAnimations().forEach((a) => a.cancel());
        timer = window.setTimeout(flip, HOLD);
      };
    };

    timer = window.setTimeout(flip, 1300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [ready]);

  // LiquidReveal color-trail canvas over B&W portrait (optimized: reuses base image, pre-rendered brush stamp, viewport-gated)
  useEffect(() => {
    const stage = figRef.current;
    const base = figImgRef.current;
    const canvas = figCanvasRef.current;
    if (!stage || !base || !canvas) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(max-width: 1023.98px), (hover: none)').matches;
    if (reduced || coarse) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const brushRadius = 143;
    const decay = 0.016;

    const mk = () => {
      const c = document.createElement('canvas');
      return [c, c.getContext('2d')!] as const;
    };
    const [bwC, bwX] = mk();
    const [colC, colX] = mk();
    const [mask, mX] = mk();
    const [tmp, tX] = mk();
    const [brushC, brushX] = mk();

    let W = 1;
    let H = 1;
    let radius = brushRadius * dpr;
    const points: Array<{ x: number; y: number }> = [];
    let last: { x: number; y: number } | null = null;
    let idle = 999;
    let running = false;
    let showing = false;
    let raf = 0;
    let lastTs = 0;
    let cachedRect = stage.getBoundingClientRect();
    let rectDirty = true;

    const buildBrushStamp = () => {
      const size = Math.max(2, Math.ceil(radius * 2));
      brushC.width = size;
      brushC.height = size;
      const half = size / 2;
      const g = brushX.createRadialGradient(half, half, 0, half, half, radius);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.55, 'rgba(255,255,255,.82)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      brushX.clearRect(0, 0, size, size);
      brushX.fillStyle = g;
      brushX.fillRect(0, 0, size, size);
    };

    const fitDraw = (x: CanvasRenderingContext2D, img: HTMLImageElement, grayscale = false) => {
      x.clearRect(0, 0, W, H);
      if (!img.naturalWidth) return;
      const s = Math.min(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      x.save();
      x.filter = grayscale ? 'grayscale(1)' : 'none';
      x.drawImage(img, (W - dw) / 2, H - dh, dw, dh);
      x.restore();
    };

    const drawSources = () => {
      if (!base.complete || !base.naturalWidth) return;
      fitDraw(bwX, base, true);
      fitDraw(colX, base, false);
    };

    const hide = () => {
      showing = false;
      base.style.visibility = '';
      ctx.clearRect(0, 0, W, H);
      mX.clearRect(0, 0, W, H);
    };

    const measure = () => {
      cachedRect = stage.getBoundingClientRect();
      rectDirty = false;
      W = Math.max(1, Math.round(cachedRect.width * dpr));
      H = Math.max(1, Math.round(cachedRect.height * dpr));
      for (const c of [canvas, bwC, colC, mask, tmp]) {
        c.width = W;
        c.height = H;
      }
      radius = brushRadius * dpr;
      buildBrushStamp();
      drawSources();
      hide();
    };

    const onBaseLoad = () => drawSources();
    base.addEventListener('load', onBaseLoad);

    const onScrollDirty = () => {
      rectDirty = true;
    };

    const render = () => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(bwC, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(mask, 0, 0);

      tX.globalCompositeOperation = 'source-over';
      tX.clearRect(0, 0, W, H);
      tX.drawImage(colC, 0, 0);
      tX.globalCompositeOperation = 'destination-in';
      tX.drawImage(mask, 0, 0);

      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(tmp, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
    };

    const show = () => {
      if (!showing) {
        showing = true;
        render();
        base.style.visibility = 'hidden';
      }
    };

    const frame = (now: number) => {
      if (document.hidden || !heroInViewRef.current) {
        hide();
        running = false;
        lastTs = 0;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 1 / 60;
      lastTs = now;
      const stepScale = dt * 60;

      const drawing = points.length > 0;
      if (drawing) idle = 0;
      else idle += stepScale;
      if (idle >= 120) {
        hide();
        running = false;
        lastTs = 0;
        return;
      }
      const baseFade = drawing ? decay : Math.min(decay + idle * 0.004, 0.5);
      const fade = 1 - Math.pow(1 - baseFade, stepScale);
      mX.globalCompositeOperation = 'destination-out';
      mX.fillStyle = `rgba(0,0,0,${fade.toFixed(4)})`;
      mX.fillRect(0, 0, W, H);
      if (drawing) {
        mX.globalCompositeOperation = 'source-over';
        const half = brushC.width / 2;
        for (const p of points) {
          mX.drawImage(brushC, p.x - half, p.y - half);
        }
        points.length = 0;
      }
      render();
      show();
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (!heroInViewRef.current || !base.naturalWidth) return;
      if (rectDirty) {
        cachedRect = stage.getBoundingClientRect();
        rectDirty = false;
      }
      const x = (e.clientX - cachedRect.left) * dpr;
      const y = (e.clientY - cachedRect.top) * dpr;
      if (x < -radius || y < -radius || x > W + radius || y > H + radius) {
        last = null;
        return;
      }
      if (last) {
        const dx = x - last.x;
        const dy = y - last.y;
        const dist = Math.hypot(dx, dy);
        const stepSize = Math.max(radius * 0.3, 1);
        const n = Math.min(Math.ceil(dist / stepSize), 48);
        for (let i = 1; i <= n; i++) {
          points.push({ x: last.x + (dx * i) / n, y: last.y + (dy * i) / n });
        }
      } else {
        points.push({ x, y });
      }
      last = { x, y };
      if (!running) {
        running = true;
        idle = 0;
        lastTs = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    let measureRaf = 0;
    const scheduleMeasure = () => {
      if (!measureRaf) {
        measureRaf = requestAnimationFrame(() => {
          measureRaf = 0;
          measure();
        });
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScrollDirty, { passive: true });
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(stage);
    measure();

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(measureRaf);
      base.removeEventListener('load', onBaseLoad);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScrollDirty);
      ro.disconnect();
    };
  }, []);

  const currentSkill = SKILLS[skillIndex];
  const nextSkill = SKILLS[(skillIndex + 1) % SKILLS.length];
  const currentNo = formatCalendarCounter(skillIndex, SKILLS.length);
  const nextNo = formatCalendarCounter((skillIndex + 1) % SKILLS.length, SKILLS.length);

  return (
    <section id="home" ref={heroRef} className="hero" aria-label="Introduction">
      <div className="hero__bg" />
      <div className="hero__vig" />

      <div className="hero__stage">
        <div
          className="fig"
          id="fig"
          ref={figRef}
          onClick={(e) => {
            if (!(e.target as HTMLElement).closest('.fig__card')) onOpenHolo();
          }}
        >
          <img
            id="figBase"
            ref={figImgRef}
            src="/assets/aistudio/WhatsApp_Image_2024-10-14_at_21.28.47_520f2820-Photoroom_f825c281.png"
            alt="Muhamad Rizaldhani Darmawan portrait"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
          />
          <canvas id="figCanvas" ref={figCanvasRef} aria-hidden="true" />
          <button
            className="fig__card"
            id="holoOpen"
            aria-haspopup="dialog"
            aria-controls="holo"
            onClick={(e) => {
              e.stopPropagation();
              onOpenHolo();
            }}
          >
            My ability card
          </button>
        </div>
      </div>

      <div className="shell hero__content">
        <div className="hero__left">
          <p className="eyebrow rv" style={{ '--d': '200ms' } as React.CSSProperties}>
            Muhamad Rizaldhani Darmawan · Independent Freelancer
          </p>
          <h1 className="h1">
            <span className="sr-only">
              Hi, I&apos;m Muhamad Rizaldhani Darmawan. I am a photographer, graphic designer, UI/UX designer and developer.
            </span>
            <span aria-hidden="true">
              <span className="line">
                <span style={{ '--d': '250ms' } as React.CSSProperties}>Hi, I&apos;m Rizaldhani.</span>
              </span>
              <span className="line">
                <span className="soft" style={{ '--d': '370ms' } as React.CSSProperties}>
                  I am a
                </span>
              </span>
              <span className="cal-line">
                <span
                  className="cal rv"
                  id="cal"
                  ref={calRef}
                  style={{ '--d': '520ms', '--cal-w': calW } as React.CSSProperties}
                >
                  <span className="cal__body">
                    <span className="cal__stand" />
                    <span className="cal__stack">
                      <span className="cal__back">
                        <span className="cal__holes">
                          {Array.from({ length: ringsCount }).map((_, idx) => (
                            <i key={idx} />
                          ))}
                        </span>
                      </span>
                      <span className="cal__page" data-under ref={underRef}>
                        <span className="cal__holes">
                          {Array.from({ length: ringsCount }).map((_, idx) => (
                            <i key={idx} />
                          ))}
                        </span>
                        <span className="cal__word">{nextSkill}</span>
                        <span className="cal__no">{nextNo}</span>
                        <span className="cal__shade" />
                      </span>
                      <span className="cal__leaf" ref={leafRef}>
                        <span className="cal__face" ref={faceRef}>
                          <span className="cal__holes">
                            {Array.from({ length: ringsCount }).map((_, idx) => (
                              <i key={idx} />
                            ))}
                          </span>
                          <span className="cal__word">{currentSkill}</span>
                          <span className="cal__no">{currentNo}</span>
                          <span className="cal__shade" />
                        </span>
                        <span className="cal__rear">
                          <span className="cal__holes">
                            {Array.from({ length: ringsCount }).map((_, idx) => (
                              <i key={idx} />
                            ))}
                          </span>
                        </span>
                      </span>
                    </span>
                    <span className="cal__rings">
                      {Array.from({ length: ringsCount }).map((_, idx) => (
                        <i key={idx} />
                      ))}
                    </span>
                  </span>
                  <span className="cal__measure" aria-hidden="true" />
                </span>
              </span>
            </span>
          </h1>

          <div className="ctas rv" style={{ '--d': '750ms' } as React.CSSProperties}>
            <button className="pill pill--dark pill--arrow" onClick={onOpenContact}>
              <span className="pill__in">
                Hire me
                <span className="pill__badge">
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </span>
            </button>
            <button className="pill pill--outline" onClick={onSeeWork}>
              <span className="pill__in">See my work</span>
            </button>
          </div>
        </div>
      </div>

      <div className="shell hero__bar rv">
        <span>Available for work</span>
        <span className="mid">Remote-first, worldwide</span>
        <span className="scroll">
          Scroll to explore <i aria-hidden="true">↓</i>
        </span>
      </div>
    </section>
  );
}
