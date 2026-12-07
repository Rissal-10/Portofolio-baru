/**
 * Pure easing & interpolation helpers for door transitions, plus a lightweight
 * imperative GPU veil controller that drives opacity directly on the DOM node
 * without triggering React re-renders.
 */

export function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function computeDoorScrollDuration(distancePx: number): number {
  if (distancePx <= 30) return 0;
  return Math.min(0.62, Math.max(0.32, distancePx / 2400));
}

export function computeDoorZoomScale(
  viewportW: number,
  viewportH: number,
  gapW: number,
  gapH: number
): number {
  const raw = Math.max(viewportW / Math.max(10, gapW), viewportH / Math.max(10, gapH)) * 0.85;
  return Math.min(6.5, Math.max(2, raw));
}

let veilEl: HTMLDivElement | null = null;
let veilRaf = 0;
let veilOpacity = 0;

export function registerDoorVeil(el: HTMLDivElement | null): void {
  veilEl = el;
  if (el) {
    el.style.opacity = veilOpacity.toFixed(4);
    el.style.visibility = veilOpacity > 0.001 ? 'visible' : 'hidden';
  }
}

export function setDoorVeilImmediate(opacity: number, darkroom = false): void {
  cancelAnimationFrame(veilRaf);
  veilRaf = 0;
  veilOpacity = Math.max(0, Math.min(1, opacity));
  if (!veilEl) return;
  veilEl.classList.toggle('door-veil--dark', darkroom);
  veilEl.style.opacity = veilOpacity.toFixed(4);
  veilEl.style.visibility = veilOpacity > 0.001 ? 'visible' : 'hidden';
}

export function fadeDoorVeil(
  target: 0 | 1,
  durationMs: number,
  darkroom?: boolean
): Promise<void> {
  return new Promise((resolve) => {
    cancelAnimationFrame(veilRaf);
    veilRaf = 0;

    if (!veilEl) {
      veilOpacity = target;
      resolve();
      return;
    }

    if (typeof darkroom === 'boolean') {
      veilEl.classList.toggle('door-veil--dark', darkroom);
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || durationMs <= 0) {
      setDoorVeilImmediate(target, darkroom ?? veilEl.classList.contains('door-veil--dark'));
      resolve();
      return;
    }

    const from = veilOpacity;
    if (Math.abs(target - from) < 0.005) {
      setDoorVeilImmediate(target, darkroom ?? veilEl.classList.contains('door-veil--dark'));
      resolve();
      return;
    }

    veilEl.style.visibility = 'visible';
    const t0 = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      // Use crisp ease-out when revealing (1 -> 0) and smooth in-out when covering (0 -> 1)
      const eased = target === 0 ? 1 - Math.pow(1 - p, 3) : easeInOutCubic(p);
      veilOpacity = from + (target - from) * eased;
      if (veilEl) {
        veilEl.style.opacity = veilOpacity.toFixed(4);
      }
      if (p < 1) {
        veilRaf = requestAnimationFrame(step);
      } else {
        veilRaf = 0;
        veilOpacity = target;
        if (veilEl) {
          veilEl.style.opacity = String(target);
          if (target === 0) veilEl.style.visibility = 'hidden';
        }
        resolve();
      }
    };

    veilRaf = requestAnimationFrame(step);
  });
}
