import { useEffect, useRef } from 'react';

interface PullCordProps {
  mode: 'light' | 'dark';
  away?: boolean;
  ready: boolean;
  onToggleMode: () => void;
}

interface RopePoint {
  x: number;
  y: number;
  px: number;
  py: number;
}

export function PullCord({ mode, away = false, ready, onToggleMode }: PullCordProps) {
  const cordRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef(onToggleMode);
  toggleRef.current = onToggleMode;
  const shadowAlphaRef = useRef(mode === 'dark' ? 0.55 : 0.2);
  shadowAlphaRef.current = mode === 'dark' ? 0.55 : 0.2;

  useEffect(() => {
    const cord = cordRef.current;
    const cv = canvasRef.current;
    const hit = hitRef.current;
    if (!cord || !cv || !hit) return;

    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const N = 13;
    const STEP = 1 / 120;
    const GRAVITY = 2100;
    const DAMP = 0.992;
    const HIDDEN = 240;

    let W = 120;
    let H = 400;
    let dpr = 1;
    let ax = 60;
    let ropeLen = 220;
    let seg = ropeLen / N;
    let thick = 3.2;
    let knobS = 1;
    let cordLeft = 0;
    let cordTop = 0;

    // Pre-create static gradients once instead of allocating 4 CanvasGradients per frame
    const ferruleGrad = ctx.createLinearGradient(-3.6, 0, 3.6, 0);
    ferruleGrad.addColorStop(0, '#5b4a2c');
    ferruleGrad.addColorStop(0.3, '#e8d59e');
    ferruleGrad.addColorStop(0.55, '#b0924f');
    ferruleGrad.addColorStop(1, '#4a3a1f');

    const woodGrad = ctx.createLinearGradient(-9.6, 0, 9.6, 0);
    woodGrad.addColorStop(0, '#24150c');
    woodGrad.addColorStop(0.22, '#6b3f22');
    woodGrad.addColorStop(0.4, '#a8693d');
    woodGrad.addColorStop(0.58, '#7c4828');
    woodGrad.addColorStop(0.85, '#3b2213');
    woodGrad.addColorStop(1, '#1d110a');

    const hlGrad = ctx.createRadialGradient(-3.6, 17, 0.5, -3.6, 17, 9);
    hlGrad.addColorStop(0, 'rgba(255,226,190,.42)');
    hlGrad.addColorStop(1, 'rgba(255,226,190,0)');

    const boGrad = ctx.createLinearGradient(0, 24, 0, 35.5);
    boGrad.addColorStop(0, 'rgba(0,0,0,0)');
    boGrad.addColorStop(1, 'rgba(0,0,0,.35)');

    const pts: RopePoint[] = Array.from({ length: N + 1 }, () => ({
      x: 0,
      y: 0,
      px: 0,
      py: 0,
    }));

    let ext = 0;
    let extV = 0;
    let dropped = false;
    let live = false;
    let grab = -1;
    let grabPt = { x: 0, y: 0 };
    let grabOffset = { x: 0, y: 0 };
    let pulled = false;
    let pullY = 0;
    let sleeping = false;
    let still = 0;
    let touchedAt = 0;
    let lastT = 0;
    let acc = 0;
    let raf = 0;
    let lastClickAt = 0;
    const brush = { last: null as { x: number; y: number } | null };

    const layout = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = cord.getBoundingClientRect();
      cordLeft = r.left;
      cordTop = r.top;
      W = Math.max(80, r.width || 110);
      H = Math.max(260, r.height || 380);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);

      const mob = window.innerWidth < 640;
      ax = mob ? Math.max(W * 0.62, W - 44) : Math.max(W * 0.56, W - 76);
      ropeLen = mob ? Math.min(185, H * 0.58) : Math.min(270, H * 0.68);
      seg = ropeLen / N;
      thick = mob ? 2.7 : 3.2;
      knobS = mob ? 0.88 : 1;

      if (!dropped) {
        pts.forEach((p, i) => {
          p.y = p.py = -HIDDEN - i * seg * 0.98;
          p.x = p.px = ax + Math.sin(i * 0.5) * 1.5;
        });
      }
    };

    const wake = () => {
      still = 0;
      touchedAt = performance.now();
      if (!sleeping) return;
      sleeping = false;
      lastT = 0;
      acc = 0;
      raf = requestAnimationFrame(loop);
    };

    const local = (e: PointerEvent) => ({
      x: e.clientX - cordLeft,
      y: e.clientY - cordTop,
    });

    const step = (dt: number) => {
      const topY = dropped ? 0 : -HIDDEN;
      const curSeg = seg + ext / N;

      // Return spring on cord extension
      const springF = -240 * ext - 18 * extV;
      extV += springF * dt;
      ext += extV * dt;
      if (ext < 0) {
        ext = 0;
        extV = 0;
      }

      pts[0].x = ax;
      pts[0].y = topY;
      pts[0].px = ax;
      pts[0].py = topY;

      for (let i = 1; i <= N; i++) {
        const p = pts[i];
        const vx = (p.x - p.px) * DAMP;
        const vy = (p.y - p.py) * DAMP;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + GRAVITY * dt * dt;
      }

      if (grab >= 0) {
        pts[grab].x = grabPt.x - grabOffset.x;
        pts[grab].y = grabPt.y - grabOffset.y;
      }

      for (let iter = 0; iter < 14; iter++) {
        pts[0].x = ax;
        pts[0].y = topY;
        for (let i = 0; i < N; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1e-6;
          const diff = (dist - curSeg) / dist;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
        if (grab >= 0) {
          pts[grab].x = grabPt.x - grabOffset.x;
          pts[grab].y = grabPt.y - grabOffset.y;
        }
      }
    };

    const pathThrough = (c: CanvasRenderingContext2D, ps: RopePoint[]) => {
      c.beginPath();
      c.moveTo(ps[0].x, ps[0].y);
      for (let i = 1; i < ps.length - 1; i++) {
        const mx = (ps[i].x + ps[i + 1].x) / 2;
        const my = (ps[i].y + ps[i + 1].y) / 2;
        c.quadraticCurveTo(ps[i].x, ps[i].y, mx, my);
      }
      const l = ps[ps.length - 1];
      c.lineTo(l.x, l.y);
    };

    const samples = (ps: RopePoint[], spacing: number) => {
      const out: Array<{ x: number; y: number; tx: number; ty: number }> = [];
      let carry = 0;
      for (let i = 0; i < ps.length - 1; i++) {
        const a = ps[i];
        const b = ps[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1e-6;
        let s = carry;
        while (s < len) {
          out.push({
            x: a.x + (dx * s) / len,
            y: a.y + (dy * s) / len,
            tx: dx / len,
            ty: dy / len,
          });
          s += spacing;
        }
        carry = s - len;
      }
      return out;
    };

    const knobPath = (c: CanvasRenderingContext2D) => {
      c.beginPath();
      c.moveTo(-3.1, 6.2);
      c.bezierCurveTo(-3.6, 10.5, -9.6, 13.5, -9.6, 22.5);
      c.bezierCurveTo(-9.6, 30.5, -5.4, 35, 0, 35);
      c.bezierCurveTo(5.4, 35, 9.6, 30.5, 9.6, 22.5);
      c.bezierCurveTo(9.6, 13.5, 3.6, 10.5, 3.1, 6.2);
      c.closePath();
    };

    const drawKnob = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      ang: number,
      shadowOnly: boolean
    ) => {
      c.save();
      c.translate(x, y);
      c.rotate(ang - Math.PI / 2);
      c.scale(knobS, knobS);
      if (shadowOnly) {
        knobPath(c);
        c.fill();
        c.fillRect(-3.4, -0.5, 6.8, 7.5);
        c.restore();
        return;
      }

      c.fillStyle = ferruleGrad;
      c.beginPath();
      if (c.roundRect) c.roundRect(-3.5, -0.6, 7, 7.6, 1.2);
      else c.rect(-3.5, -0.6, 7, 7.6);
      c.fill();
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.fillRect(-3.5, 2.6, 7, 0.7);
      c.fillRect(-3.5, 4.4, 7, 0.6);

      knobPath(c);
      c.fillStyle = woodGrad;
      c.fill();

      c.save();
      knobPath(c);
      c.clip();
      c.strokeStyle = 'rgba(30,14,6,.28)';
      c.lineWidth = 0.55;
      for (let k = -3; k <= 3; k++) {
        c.beginPath();
        c.moveTo(k * 2.4 - 0.6, 8);
        c.bezierCurveTo(k * 2.9 + 1, 16, k * 2.2 - 1, 26, k * 1.6, 35);
        c.stroke();
      }
      c.fillStyle = hlGrad;
      c.fillRect(-10, 6, 20, 30);

      c.fillStyle = boGrad;
      c.fillRect(-10, 6, 20, 30);
      c.restore();

      c.fillStyle = 'rgba(255,240,220,.38)';
      c.beginPath();
      c.ellipse(-4.4, 20.5, 1.1, 5.2, -0.08, 0, Math.PI * 2);
      c.fill();
      c.restore();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const last = pts[N];
      const prev = pts[N - 1];
      const ang = Math.atan2(last.y - prev.y, last.x - prev.x);

      const sa = shadowAlphaRef.current;

      // Fast two-pass soft shadow without expensive per-frame CPU Gaussian ctx.filter blur
      ctx.save();
      ctx.translate(7, 11);
      ctx.lineCap = 'round';
      pathThrough(ctx, pts);
      ctx.strokeStyle = `rgba(0,0,0,${(sa * 0.22).toFixed(3)})`;
      ctx.lineWidth = thick + 5.5;
      ctx.stroke();
      ctx.strokeStyle = `rgba(0,0,0,${(sa * 0.45).toFixed(3)})`;
      ctx.lineWidth = thick + 1.8;
      ctx.stroke();
      ctx.fillStyle = `rgba(0,0,0,${(sa * 0.55).toFixed(3)})`;
      drawKnob(ctx, last.x, last.y, ang, true);
      ctx.restore();

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      pathThrough(ctx, pts);
      ctx.strokeStyle = '#6f6455';
      ctx.lineWidth = thick + 1.3;
      ctx.stroke();
      ctx.strokeStyle = '#d6ccba';
      ctx.lineWidth = thick;
      ctx.stroke();

      const sm = samples(pts, thick * 1.05);
      ctx.lineWidth = Math.max(0.6, thick * 0.24);
      ctx.strokeStyle = 'rgba(96,82,64,.55)';
      ctx.beginPath();
      for (const q of sm) {
        if (q.y < -2) continue;
        const nx = -q.ty;
        const ny = q.tx;
        const h = thick * 0.5;
        ctx.moveTo(q.x - nx * h - q.tx * h * 0.7, q.y - ny * h - q.ty * h * 0.7);
        ctx.lineTo(q.x + nx * h + q.tx * h * 0.7, q.y + ny * h + q.ty * h * 0.7);
      }
      ctx.stroke();

      ctx.save();
      ctx.translate(-thick * 0.2, -thick * 0.05);
      pathThrough(ctx, pts);
      ctx.strokeStyle = 'rgba(255,252,244,.55)';
      ctx.lineWidth = thick * 0.28;
      ctx.stroke();
      ctx.restore();

      drawKnob(ctx, last.x, last.y, ang, false);

      const kx = last.x + Math.cos(ang) * 20 * knobS;
      const ky = last.y + Math.sin(ang) * 20 * knobS;
      hit.style.transform = `translate(${kx}px, ${ky}px)`;
    };

    const triggerPull = () => {
      wake();
      ext = Math.max(ext, 28);
      extV = 120;
      pts[N].py -= 4;
      toggleRef.current();
    };

    const startDrag = (e: PointerEvent, idx: number) => {
      wake();
      grab = idx;
      pulled = false;
      const p = local(e);
      grabPt = p;
      grabOffset = { x: p.x - pts[idx].x, y: p.y - pts[idx].y };
      pullY = p.y;
      cord.classList.add('grab');
    };

    const onHitDown = (e: PointerEvent) => {
      e.preventDefault();
      startDrag(e, N);
    };

    const onWindowMove = (e: PointerEvent) => {
      if (grab >= 0) {
        wake();
        const p = local(e);
        grabPt = p;
        const dy = p.y - pullY;
        if (dy > 26 && !pulled) {
          pulled = true;
          ext = Math.min(44, dy);
          toggleRef.current();
        }
        return;
      }
      if (e.pointerType !== 'mouse') return;
      const p = local(e);
      if (p.x < -20 || p.y < -20 || p.x > W + 20 || p.y > H + 20) {
        brush.last = null;
        return;
      }
      if (brush.last) {
        wake();
        const vx = p.x - brush.last.x;
        const vy = p.y - brush.last.y;
        for (let i = 2; i <= N; i++) {
          const q = pts[i];
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d < 16) {
            const f = (1 - d / 16) * 0.35;
            q.x += vx * f;
            q.y += vy * f * 0.5;
          }
        }
      }
      brush.last = p;
    };

    const onWindowUp = () => {
      if (grab < 0) return;
      const wasPulled = pulled;
      grab = -1;
      cord.classList.remove('grab');
      if (!wasPulled) {
        const now = performance.now();
        if (now - lastClickAt > 250) {
          lastClickAt = now;
          triggerPull();
        }
      }
    };

    const onHitKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerPull();
      }
    };

    const loop = (now: number) => {
      if (document.hidden) {
        sleeping = true;
        return;
      }
      if (!lastT) lastT = now;
      const dt = Math.min((now - lastT) / 1000, 1 / 20);
      lastT = now;
      acc += dt;
      while (acc >= STEP) {
        step(STEP);
        acc -= STEP;
      }
      if (dropped && live && grab < 0 && now - touchedAt > 2500) {
        for (const q of pts) {
          q.px += (q.x - q.px) * 0.06;
          q.py += (q.y - q.py) * 0.06;
        }
      }
      draw();
      let motion = Math.abs(extV) + Math.abs(ext);
      for (const q of pts) {
        motion = Math.max(motion, Math.abs(q.x - q.px) + Math.abs(q.y - q.py));
      }
      if (dropped && live && grab < 0 && motion < 0.06) {
        if (++still > 30) {
          for (const q of pts) {
            q.px = q.x;
            q.py = q.y;
          }
          sleeping = true;
          return;
        }
      } else {
        still = 0;
      }
      raf = requestAnimationFrame(loop);
    };

    layout();
    let dropTimer = 0;
    let liveTimer = 0;
    const drop = () => {
      if (dropped) return;
      dropped = true;
      for (const p of pts) p.px = p.x - 0.45;
      liveTimer = window.setTimeout(() => {
        live = true;
      }, 900);
      wake();
    };

    if (ready) {
      dropTimer = window.setTimeout(drop, 250);
    }

    const onResize = () => {
      wake();
      layout();
    };

    hit.addEventListener('pointerdown', onHitDown);
    hit.addEventListener('keydown', onHitKey);
    window.addEventListener('pointermove', onWindowMove, { passive: true });
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('resize', onResize);

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(dropTimer);
      clearTimeout(liveTimer);
      hit.removeEventListener('pointerdown', onHitDown);
      hit.removeEventListener('keydown', onHitKey);
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('resize', onResize);
    };
  }, [ready]);

  return (
    <div ref={cordRef} className={`cord${away ? ' away' : ''}`} id="cord">
      <canvas id="cordCanvas" className="cord__cv" ref={canvasRef} aria-hidden="true" />
      <button
        className="cord__hit"
        id="cordHit"
        ref={hitRef}
        role="switch"
        aria-checked={mode === 'dark'}
        aria-label="Dark mode (pull the cord)"
        title="Pull to switch theme"
      />
    </div>
  );
}
