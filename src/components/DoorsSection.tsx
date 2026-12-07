import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { DOORS, type RouteView } from '../utils/portfolioLogic';

export interface DoorsHandle {
  openDoor: (index: number) => void;
}

export interface PendingDoorFlow {
  fromIndex: number | null;
  toIndex: number | null;
}

interface DoorsSectionProps {
  pendingFlow?: PendingDoorFlow | null;
  onFlowComplete?: () => void;
  onEnterRoute: (slug: RouteView) => void;
  onWalkStateChange?: (walking: boolean) => void;
}

export const DoorsSection = forwardRef<DoorsHandle, DoorsSectionProps>(function DoorsSection(
  { pendingFlow, onFlowComplete, onEnterRoute, onWalkStateChange },
  ref
) {
  const secRef = useRef<HTMLElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const unitRefs = useRef<Array<HTMLLIElement | null>>([]);
  const doorRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [activeDoor, setActiveDoor] = useState<number>(-1);
  const [infoVisible, setInfoVisible] = useState(false);
  const [infoPos, setInfoPos] = useState<{ left: number; top: number; width: number }>({
    left: 0,
    top: 0,
    width: 320,
  });
  const [secretRevealed, setSecretRevealed] = useState(false);
  const [mobileIdx, setMobileIdx] = useState(0);

  const busyRef = useRef(false);
  const springsRef = useRef<
    Array<{ set: (target: number) => void; snap: (val: number) => void; cancel: () => void }>
  >([]);

  const enterDoorRef = useRef<(idx: number) => void>(() => {});
  const onFlowCompleteRef = useRef(onFlowComplete);
  onFlowCompleteRef.current = onFlowComplete;
  const onWalkStateChangeRef = useRef(onWalkStateChange);
  onWalkStateChangeRef.current = onWalkStateChange;

  // Initialize springs before any layout choreography uses them
  useLayoutEffect(() => {
    const ANG = 70;
    const created = DOORS.map((_, idx) => {
      let x = 0;
      let v = 0;
      let target = 0;
      let raf = 0;

      const render = (val: number) => {
        const doorEl = doorRefs.current[idx];
        const unitEl = unitRefs.current[idx];
        const clamped = Math.max(0, val);
        if (doorEl) doorEl.style.transform = `rotateY(${clamped * ANG}deg)`;
        if (unitEl) unitEl.style.setProperty('--o', clamped.toFixed(4));
      };

      const step = () => {
        const dt = 1 / 60;
        const a = 120 * (target - x) - 14 * v;
        v += a * dt;
        x += v * dt;
        render(x);
        if (Math.abs(target - x) < 0.001 && Math.abs(v) < 0.001) {
          x = target;
          v = 0;
          render(x);
          raf = 0;
          return;
        }
        raf = requestAnimationFrame(step);
      };

      render(0);
      return {
        set(t: number) {
          target = t;
          if (!raf) raf = requestAnimationFrame(step);
        },
        snap(val: number) {
          cancelAnimationFrame(raf);
          raf = 0;
          x = val;
          target = val;
          v = 0;
          render(val);
        },
        cancel() {
          cancelAnimationFrame(raf);
        },
      };
    });

    springsRef.current = created;
    return () => {
      created.forEach((s) => s.cancel());
    };
  }, []);

  // Reveal doors on scroll intersection (skip .pre if already revealed or arriving via door flow)
  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    if (pendingFlow || sec.classList.contains('in')) {
      sec.classList.remove('pre');
      sec.classList.add('in');
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      sec.classList.add('in');
      return;
    }
    sec.classList.add('pre');
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          sec.classList.add('in');
          requestAnimationFrame(() => sec.classList.remove('pre'));
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(sec);
    return () => io.disconnect();
  }, [pendingFlow]);

  // Mobile scroll index tracking
  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth > 639.98) return;
      const sec = secRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const total = Math.max(1, sec.offsetHeight - window.innerHeight);
      const prog = Math.min(1, Math.max(0, -rect.top / total));
      const idx = Math.min(3, Math.floor(prog * 4));
      setMobileIdx(idx);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const positionInfoForDoor = useCallback((idx: number) => {
    const wallEl = wallRef.current;
    const infoEl = infoRef.current;
    const unitEl = unitRefs.current[idx];
    if (!wallEl || !infoEl || !unitEl) return;

    const visibleUnits = unitRefs.current.filter(
      (u): u is HTMLLIElement => !!u && getComputedStyle(u).visibility !== 'hidden'
    );
    const vi = visibleUnits.indexOf(unitEl);
    if (vi < 0 || visibleUnits.length < 2) return;

    const wr = wallEl.getBoundingClientRect();
    const r = unitEl.getBoundingClientRect();
    const toRight = vi < 2 && !!visibleUnits[vi + 2];
    const aEl = toRight ? visibleUnits[vi + 1] : visibleUnits[vi - 2] || visibleUnits[vi - 1];
    const bEl = toRight ? visibleUnits[vi + 2] : visibleUnits[vi - 1];
    if (!aEl || !bEl) return;

    const a = aEl.getBoundingClientRect();
    const b = bEl.getBoundingClientRect();
    const left = Math.min(a.left, b.left);
    const right = Math.max(a.right, b.right);
    const w = Math.min(right - left, 22 * 16);

    setInfoPos({
      width: w,
      left: left - wr.left + (right - left - w) / 2,
      top: Math.max(64, r.top - wr.top + r.height * 0.42 - (infoEl.offsetHeight || 220) / 2),
    });
  }, []);

  const handleHoverDoor = useCallback(
    (idx: number) => {
      if (busyRef.current) return;
      const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (!canHover) return;

      if (idx < 0) {
        setActiveDoor(-1);
        setInfoVisible(false);
        springsRef.current.forEach((s) => s.set(0));
        return;
      }

      setActiveDoor(idx);
      springsRef.current.forEach((s, k) => s.set(k === idx ? 0.1 : 0));
      requestAnimationFrame(() => {
        positionInfoForDoor(idx);
        setInfoVisible(true);
      });
    },
    [positionInfoForDoor]
  );

  // Floating "Click to enter" badge
  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;
    const badge = badgeRef.current;
    if (!badge) return;

    const move = (e: PointerEvent) => {
      badge.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  const enterDoor = useCallback(
    (idx: number) => {
      if (busyRef.current) return;
      const doorSpec = DOORS[idx];
      if (!doorSpec) return;

      const sec = secRef.current;
      const unitEl = unitRefs.current[idx];
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      busyRef.current = true;
      onWalkStateChange?.(true);
      setActiveDoor(-1);
      setInfoVisible(false);
      badgeRef.current?.classList.remove('on');

      if (doorSpec.secret) setSecretRevealed(true);

      springsRef.current.forEach((s, k) => {
        if (k !== idx) s.set(0);
      });

      unitEl?.classList.add('press');
      setTimeout(() => unitEl?.classList.remove('press'), 320);

      setTimeout(() => {
        springsRef.current[idx]?.set(1);
      }, reduced ? 0 : 140);

      setTimeout(() => {
        if (!sec || !unitEl || reduced) {
          busyRef.current = false;
          onWalkStateChange?.(false);
          onEnterRoute(doorSpec.slug);
          return;
        }

        const opening = unitEl.querySelector('.opening')?.getBoundingClientRect();
        const doorRect = unitEl.querySelector('.door')?.getBoundingClientRect();
        if (!opening || !doorRect) {
          busyRef.current = false;
          onWalkStateChange?.(false);
          onEnterRoute(doorSpec.slug);
          return;
        }

        const gapL = Math.min(Math.max(doorRect.right, opening.left), opening.right - 6);
        const gw = Math.max(opening.right - gapL, 10);
        const gh = opening.height;
        const cx = (gapL + opening.right) / 2;
        const cy = opening.top + gh * 0.5;
        const sr = sec.getBoundingClientRect();

        sec.style.transformOrigin = `${cx - sr.left}px ${cy - sr.top}px`;
        sec.classList.add('through', 'lift');

        const tx = window.innerWidth / 2 - cx;
        const ty = window.innerHeight / 2 - cy;
        const sEnd = Math.min(26, Math.max(window.innerWidth / gw, window.innerHeight / gh) * 1.12);
        const t0 = performance.now();
        const D = 850;
        const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / D);
          const e = ease(p);
          const sc = Math.exp(Math.log(sEnd) * e);
          const f = Math.min(1, e * 1.6);
          sec.style.transform = `translate(${tx * f}px, ${ty * f}px) scale(${sc})`;
          if (p < 1) {
            requestAnimationFrame(step);
          } else {
            sec.style.transform = '';
            sec.style.transformOrigin = '';
            sec.classList.remove('through', 'lift');
            springsRef.current.forEach((s) => s.set(0));
            busyRef.current = false;
            onWalkStateChange?.(false);
            onEnterRoute(doorSpec.slug);
          }
        };
        requestAnimationFrame(step);
      }, reduced ? 0 : 520);
    },
    [onEnterRoute, onWalkStateChange]
  );

  enterDoorRef.current = enterDoor;

  useImperativeHandle(
    ref,
    () => ({
      openDoor(index: number) {
        const sec = secRef.current;
        if (!sec) return;
        const mt = parseFloat(getComputedStyle(sec).marginTop) || 0;
        const targetTop = sec.getBoundingClientRect().top + window.scrollY + Math.max(0, -mt);
        const dist = Math.abs(window.scrollY - targetTop);
        if (dist > 30) {
          window.scrollTo({ top: targetTop, behavior: 'smooth' });
          setTimeout(() => enterDoor(index), 520);
        } else {
          enterDoor(index);
        }
      },
    }),
    [enterDoor]
  );

  // When returning from inside a door (exit current door, optionally enter next door)
  useLayoutEffect(() => {
    if (!pendingFlow) return;
    const sec = secRef.current;
    if (!sec) return;

    const { fromIndex, toIndex } = pendingFlow;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Reset any prior transform & ensure doors wall is immediately visible and aligned below Hero
    sec.style.transform = '';
    sec.style.transformOrigin = '';
    sec.classList.remove('pre', 'through', 'lift');
    sec.classList.add('in');
    const mt = parseFloat(getComputedStyle(sec).marginTop) || 0;
    window.scrollTo({ top: sec.offsetTop + Math.max(0, -mt), behavior: 'auto' });

    if (fromIndex === null || fromIndex < 0 || !unitRefs.current[fromIndex] || reduced) {
      onFlowCompleteRef.current?.();
      if (toIndex !== null && toIndex >= 0) {
        const t = window.setTimeout(() => enterDoorRef.current(toIndex), reduced ? 0 : 120);
        return () => clearTimeout(t);
      }
      return;
    }

    const fromUnit = unitRefs.current[fromIndex]!;
    const fromDoor = DOORS[fromIndex];
    if (fromDoor?.secret) {
      sec.classList.add('reveal');
      setSecretRevealed(true);
    }

    busyRef.current = true;
    onWalkStateChangeRef.current?.(true);

    // Snap door open synchronously so opening/door rects match zoomed-in room state
    springsRef.current[fromIndex]?.snap(1);
    fromUnit.classList.add('on');

    const opening = fromUnit.querySelector('.opening')?.getBoundingClientRect();
    const doorRect = fromUnit.querySelector('.door')?.getBoundingClientRect();
    if (!opening || !doorRect) {
      springsRef.current[fromIndex]?.snap(0);
      fromUnit.classList.remove('on');
      busyRef.current = false;
      onWalkStateChangeRef.current?.(false);
      onFlowCompleteRef.current?.();
      if (toIndex !== null && toIndex >= 0) enterDoorRef.current(toIndex);
      return;
    }

    const gapL = Math.min(Math.max(doorRect.right, opening.left), opening.right - 6);
    const gw = Math.max(opening.right - gapL, 10);
    const gh = opening.height;
    const cx = (gapL + opening.right) / 2;
    const cy = opening.top + gh * 0.5;
    const sr = sec.getBoundingClientRect();

    sec.style.transformOrigin = `${cx - sr.left}px ${cy - sr.top}px`;
    sec.classList.add('through', 'lift');

    const tx = window.innerWidth / 2 - cx;
    const ty = window.innerHeight / 2 - cy;
    const sEnd = Math.min(26, Math.max(window.innerWidth / gw, window.innerHeight / gh) * 1.12);

    // Apply initial zoomed-in transform before browser paints
    sec.style.transform = `translate(${tx}px, ${ty}px) scale(${sEnd})`;

    let rafId = 0;
    let closeStarted = false;
    let nextTimer = 0;
    const t0 = performance.now();
    const D = 780;
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    const stepOut = (now: number) => {
      const elapsed = Math.min(1, (now - t0) / D);
      // Reverse p from 1 -> 0
      const p = 1 - elapsed;
      const e = ease(p);
      const sc = Math.exp(Math.log(sEnd) * e);
      const f = Math.min(1, e * 1.6);
      sec.style.transform = `translate(${tx * f}px, ${ty * f}px) scale(${sc})`;

      // Halfway through stepping back into the hallway, close the previous door & bring back header
      if (!closeStarted && elapsed >= 0.35) {
        closeStarted = true;
        springsRef.current[fromIndex]?.set(0);
        fromUnit.classList.remove('on');
        if (toIndex === null) {
          onWalkStateChangeRef.current?.(false);
        }
      }

      if (elapsed < 1) {
        rafId = requestAnimationFrame(stepOut);
      } else {
        sec.style.transform = '';
        sec.style.transformOrigin = '';
        sec.classList.remove('through', 'lift');
        if (fromDoor?.secret && (toIndex === null || !DOORS[toIndex]?.secret)) {
          setSecretRevealed(false);
        }
        busyRef.current = false;
        if (toIndex !== null && toIndex >= 0) {
          nextTimer = window.setTimeout(() => {
            onFlowCompleteRef.current?.();
            enterDoorRef.current(toIndex);
          }, 220);
        } else {
          onWalkStateChangeRef.current?.(false);
          onFlowCompleteRef.current?.();
        }
      }
    };

    rafId = requestAnimationFrame(stepOut);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(nextTimer);
    };
  }, [pendingFlow]);

  const infoDoor = activeDoor >= 0 ? DOORS[activeDoor] : DOORS[mobileIdx] || DOORS[0];

  return (
    <>
      <section
        id="works"
        ref={secRef}
        className={`doors${activeDoor >= 0 ? ' focus' : ''}${secretRevealed ? ' reveal' : ''}`}
        aria-labelledby="doorsTitle"
      >
        <div className="doors__tex" aria-hidden="true" />
        <div className="doors__pin">
          <div className="shell doors__wall" ref={wallRef}>
            <h2 className="sr-only" id="doorsTitle">
              My work, one door per skill
            </h2>
            <p className="paint" aria-hidden="true">
              Magic happens <br className="mbr" />
              behind the doors
            </p>
            <p className="doors__hint" aria-hidden="true">
              Swipe along the wall
            </p>

            <div
              className={`dinfo${infoVisible ? ' on' : ''}`}
              id="dinfo"
              ref={infoRef}
              aria-live="polite"
              style={{
                width: `${infoPos.width}px`,
                left: `${infoPos.left}px`,
                top: `${infoPos.top}px`,
              }}
            >
              <h3 className="dinfo__h">{infoDoor.title}</h3>
              <p className="dinfo__t">{infoDoor.subtitle}</p>
              <ul className="dinfo__p">
                {infoDoor.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>

            <p className="doors__dots" aria-hidden="true">
              {[0, 1, 2, 3].map((idx) => (
                <i key={idx} className={mobileIdx === idx ? 'on' : undefined} />
              ))}
            </p>

            <ul className="doors__row">
              {DOORS.map((door, idx) => {
                const isSecretHidden = door.secret && !secretRevealed;
                return (
                  <li
                    key={door.slug}
                    ref={(el) => {
                      unitRefs.current[idx] = el;
                    }}
                    className={`unit${door.secret ? ' unit--secret' : ''}${
                      activeDoor === idx ? ' on' : ''
                    }`}
                    style={
                      {
                        '--i': idx,
                        '--door': door.doorColor,
                        '--door-dk': door.doorDarkColor,
                      } as React.CSSProperties
                    }
                    inert={isSecretHidden || undefined}
                  >
                    <button
                      type="button"
                      className="doorway"
                      aria-label={`Open the ${door.label} door`}
                      aria-description={`${door.subtitle}: ${door.bullets.join(', ')}`}
                      onPointerEnter={() => {
                        handleHoverDoor(idx);
                        if (!busyRef.current) badgeRef.current?.classList.add('on');
                      }}
                      onPointerLeave={() => {
                        handleHoverDoor(-1);
                        badgeRef.current?.classList.remove('on');
                      }}
                      onFocus={() => handleHoverDoor(idx)}
                      onBlur={() => handleHoverDoor(-1)}
                      onClick={() => enterDoor(idx)}
                    >
                      <span className="casing" />
                      <span className="opening">
                        <span className="room" />
                        <span className="spill" />
                        <span
                          className="door"
                          ref={(el) => {
                            doorRefs.current[idx] = el;
                          }}
                        >
                          <span className="door__flute" />
                          <span className="plate">{door.label}</span>
                          <span className="handle">
                            <span className="handle__lever" />
                            <span className="handle__lock" />
                          </span>
                          <span className="door__shade" />
                          <span className="leak" />
                        </span>
                        <span className="sill" />
                      </span>
                      <span className="pool" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="doors__floor" aria-hidden="true" />
        </div>
      </section>

      <div className="door-cursor" id="doorCursor" ref={badgeRef} aria-hidden="true">
        Click to enter
      </div>
    </>
  );
});
