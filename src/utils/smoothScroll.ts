import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;
let isLocked = false;
let visHandler: (() => void) | null = null;

export function initSmoothScroll(): Lenis | null {
  if (typeof window === 'undefined') return null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return null;
  }
  if (lenisInstance) return lenisInstance;

  lenisInstance = new Lenis({
    smoothWheel: true,
    syncTouch: false,
    lerp: 0.1,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
    autoRaf: true,
    allowNestedScroll: true,
  });

  if (isLocked || document.hidden) {
    lenisInstance.stop();
  }

  visHandler = () => {
    if (!lenisInstance) return;
    if (document.hidden) {
      lenisInstance.stop();
    } else if (!isLocked) {
      lenisInstance.start();
    }
  };
  document.addEventListener('visibilitychange', visHandler);

  return lenisInstance;
}

export function destroySmoothScroll(): void {
  if (visHandler) {
    document.removeEventListener('visibilitychange', visHandler);
    visHandler = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

export function syncScrollLock(locked: boolean): void {
  isLocked = locked;
  if (!lenisInstance) return;
  if (locked || document.hidden) {
    lenisInstance.stop();
  } else {
    lenisInstance.start();
  }
}

export function resizeSmoothScroll(): void {
  lenisInstance?.resize();
}

export function scrollToTarget(
  target: number | string | HTMLElement,
  options?: { immediate?: boolean; offset?: number; duration?: number }
): void {
  const immediate = options?.immediate ?? false;
  const offset = options?.offset ?? 0;
  const duration = options?.duration ?? 1.1;

  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      immediate,
      offset,
      duration,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target + offset, behavior: immediate ? 'auto' : 'smooth' });
    return;
  }

  const el =
    typeof target === 'string'
      ? document.querySelector<HTMLElement>(target)
      : target;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
}
