import { useEffect, useRef, useState } from 'react';
import { STORY_CHAPTERS, computeStoryProgress } from '../utils/portfolioLogic';

export function StorySection() {
  const secRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const ttrackRef = useRef<HTMLSpanElement>(null);
  const dtrackRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chRefs = useRef<Array<HTMLLIElement | null>>([]);

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const sec = secRef.current;
    const line = lineRef.current;
    const list = listRef.current;
    const rail = railRef.current;
    const ttrack = ttrackRef.current;
    const dtrack = dtrackRef.current;
    const cv = canvasRef.current;
    if (!sec || !line || !list || !rail || !ttrack || !dtrack || !cv) return;

    const ctx = cv.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let firstY = 0;
    let lastY = 100;
    let endY = 100;
    let cw = 0;
    let ch = 0;
    let dpr = 1;
    let fgRgb = '26,24,24';
    let raf = 0;
    let lastActiveIdx = -1;
    let lastP = -1;
    let inView = true;
    let forceDraw = true;
    let chOffsets: number[] = [];

    const readRgb = () => {
      fgRgb =
        getComputedStyle(document.documentElement).getPropertyValue('--fg-rgb').trim() ||
        '26,24,24';
      forceDraw = true;
    };

    const sizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect();
      cw = Math.max(1, r.width);
      ch = Math.max(1, r.height);
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      forceDraw = true;
    };

    const drawTunnel = (p: number) => {
      if (!ctx || window.innerWidth < 768 || reduced || cw < 10) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      const cx = cw * 0.42;
      const cy = ch * 0.52;
      const maxR = Math.hypot(cw, ch) * 0.56;
      const rings = 9;
      ctx.lineWidth = 1;
      for (let i = 0; i < rings; i++) {
        const t = ((i / rings + p * 0.85) % 1 + 1) % 1;
        const r = Math.pow(t, 1.35) * maxR;
        const alpha = (1 - t) * 0.09;
        ctx.strokeStyle = `rgba(${fgRgb},${alpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Batch all 24 clock ticks into a single path & stroke call
      const ticks = 24;
      const rot = p * Math.PI * 0.65;
      const r1 = maxR * 0.34;
      ctx.strokeStyle = `rgba(${fgRgb},0.06)`;
      ctx.beginPath();
      for (let i = 0; i < ticks; i++) {
        const a = rot + (i / ticks) * Math.PI * 2;
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        const r2 = maxR * (i % 3 === 0 ? 0.42 : 0.37);
        ctx.moveTo(cx + cosA * r1, cy + sinA * r1);
        ctx.lineTo(cx + cosA * r2, cy + sinA * r2);
      }
      ctx.stroke();
    };

    const measure = () => {
      const items = chRefs.current.filter((x): x is HTMLLIElement => !!x);
      if (!items.length) return;
      const listTop = list.offsetTop;
      const mark = (el: HTMLLIElement) => {
        const firstChild = el.firstElementChild as HTMLElement | null;
        return listTop + el.offsetTop + (firstChild ? firstChild.offsetTop : 0) + 8;
      };
      firstY = mark(items[0]);
      lastY = mark(items[items.length - 1]);
      chOffsets = items.map((el) => listTop + el.offsetTop);

      const last = items[items.length - 1];
      const padBot = parseFloat(getComputedStyle(last).paddingBottom) || 0;
      endY = listTop + last.offsetTop + last.offsetHeight - padBot;

      for (const el of [rail, dtrack, ttrack]) {
        el.style.setProperty('--r0', `${firstY}px`);
        el.style.setProperty('--rh', `${Math.max(1, endY - firstY)}px`);
      }
      if (window.innerWidth >= 768) sizeCanvas();
      forceDraw = true;
    };

    const update = () => {
      raf = 0;
      if (!inView && !forceDraw) return;
      const lr = line.getBoundingClientRect();
      const mid = window.innerHeight * 0.5;
      const y = mid - lr.top;
      const p = computeStoryProgress(y, firstY, lastY);

      if (!forceDraw && Math.abs(p - lastP) < 0.0002) return;
      lastP = p;
      forceDraw = false;

      sec.style.setProperty('--p', p.toFixed(4));
      sec.style.setProperty('--warm', p.toFixed(3));
      sec.classList.toggle('at-start', p < 0.002);

      let idx = 0;
      for (let k = 0; k < chOffsets.length; k++) {
        if (lr.top + chOffsets[k] < mid + 40) {
          idx = k;
        }
      }
      if (idx !== lastActiveIdx) {
        lastActiveIdx = idx;
        setActiveIdx(idx);
      }
      drawTunnel(p);
    };

    const schedule = () => {
      if (!inView && !forceDraw) return;
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onResize = () => {
      measure();
      schedule();
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) {
          forceDraw = true;
          schedule();
        }
      },
      { rootMargin: '220px 0px' }
    );
    io.observe(sec);

    const mo = new MutationObserver(() => {
      readRgb();
      schedule();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

    readRgb();
    measure();
    update();
    document.fonts?.ready.then(onResize);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const currentChapter = STORY_CHAPTERS[activeIdx] || STORY_CHAPTERS[0];
  const digits = String(currentChapter.year).split('');

  return (
    <section
      id="about"
      ref={secRef}
      data-ch={activeIdx}
      className={`story at-start${currentChapter.isNow ? ' is-now' : ''}`}
      aria-labelledby="storyTitle"
      style={{ '--n': STORY_CHAPTERS.length } as React.CSSProperties}
    >
      <div className="story__amb" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className="story__track">
        <div className="story__pin">
          <div className="shell story__stage">
            <div className="story__clock">
              <canvas className="story__bg" ref={canvasRef} aria-hidden="true" />
              <p className="eyebrow">My story</p>
              <h2 className="story__h" id="storyTitle">
                Let&apos;s go back in time.
              </h2>

              <div className="story__yr" aria-hidden="true">
                {digits.map((digit, colIdx) => (
                  <span key={colIdx} className="dg">
                    <span
                      className="dg__c"
                      style={{ '--d': Number(digit) } as React.CSSProperties}
                    >
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <i key={n}>{n}</i>
                      ))}
                    </span>
                  </span>
                ))}
              </div>

              <p className="story__when" aria-hidden="true">
                {currentChapter.when}
              </p>

              <div className="story__meter" aria-hidden="true">
                <svg
                  aria-hidden="true"
                  focusable="false"
                  className="story__rw"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7" />
                  <path d="M3 4v5h5" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span className="story__count tnum">
                  {String(activeIdx + 1).padStart(2, '0')}
                </span>
                <span className="story__of tnum">/ 0{STORY_CHAPTERS.length}</span>
                <i className="story__bar">
                  <b />
                </i>
              </div>
            </div>

            <div className="story__line" ref={lineRef}>
              <span className="story__rail" ref={railRef} aria-hidden="true" />
              <span className="story__ttrack" ref={ttrackRef} aria-hidden="true">
                <span className="story__tail" />
              </span>
              <span className="story__dtrack" ref={dtrackRef} aria-hidden="true">
                <span className="story__dot" />
              </span>

              <ol className="story__list" ref={listRef}>
                {STORY_CHAPTERS.map((ch, idx) => (
                  <li
                    key={ch.title + ch.when}
                    ref={(el) => {
                      chRefs.current[idx] = el;
                    }}
                    className={`ch${ch.isNow ? ' ch--now' : ''}${activeIdx === idx ? ' on' : ''}`}
                    data-y={ch.year}
                    data-when={ch.when}
                  >
                    <p className="ch__date">{ch.when}</p>
                    <h3 className="ch__t">{ch.title}</h3>
                    <p className="ch__org">{ch.org}</p>
                    <ul className="ch__b">
                      {ch.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
