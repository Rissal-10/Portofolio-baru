import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  computeDoorScrollDuration,
  computeDoorZoomScale,
  easeInOutCubic,
  fadeDoorVeil,
  setDoorVeilImmediate,
  smoothstep,
} from '../utils/doorVeil';
import { DOORS, type RouteView } from '../utils/portfolioLogic';
import { scrollToTarget } from '../utils/smoothScroll';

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
  onPreloadDoor?: (index: number) => void;
}

function measureDoorwayTarget(unitEl: HTMLLIElement, sec: HTMLElement) {
  const opening = unitEl.querySelector('.opening')?.getBoundingClientRect();
  if (!opening || opening.width < 4 || opening.height < 4) return null;

  // Target the warm open doorway interior (right 76% of the arched cavity) so camera glide
  // stays rock-steady even while the door leaf is still finishing its swing.
  const gw = Math.max(opening.width * 0.76, 10);
  const gh = opening.height;
  const cx = opening.left + opening.width * 0.62;
  const cy = opening.top + gh * 0.5;
  const sr = sec.getBoundingClientRect();

  return {
    originX: cx - sr.left,
    originY: cy - sr.top,
    tx: window.innerWidth / 2 - cx,
    ty: window.innerHeight / 2 - cy,
    sEnd: computeDoorZoomScale(window.innerWidth, window.innerHeight, gw, gh),
  };
}

export const DoorsSection = forwardRef<DoorsHandle, DoorsSectionProps>(function DoorsSection(
  { pendingFlow, onFlowComplete, onEnterRoute, onWalkStateChange, onPreloadDoor },
  ref
) {
  const secRef = useRef<HTMLElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const unitRefs = useRef<Array<HTMLLIElement | null>>([]);
  const doorRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const shadeRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [activeDoor, setActiveDoor] = useState<number>(-1);
  const [infoVisible, setInfoVisible] = useState(false);
  const [infoPos, setInfoPos] = useState<{ left: number; top: number; width: number }>({
    left: 0,
    top: 0,
    width: 320,
  });
  const [secretRevealed, setSecretRevealed] = useState(false);
  const [mobileIdx, setMobileIdx] = useState(0);

  const secretRevealedRef = useRef(false);
  const busyRef = useRef(false);
  const hoveringDoorRef = useRef(false);
  const canHoverRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const scrollTimerRef = useRef<number>(0);
  const zoomRafRef = useRef<number>(0);
  const springsRef = useRef<
    Array<{ set: (target: number) => void; snap: (val: number) => void; cancel: () => void }>
  >([]);

  const enterDoorRef = useRef<(idx: number) => void>(() => {});
  const onFlowCompleteRef = useRef(onFlowComplete);
  onFlowCompleteRef.current = onFlowComplete;
  const onWalkStateChangeRef = useRef(onWalkStateChange);
  onWalkStateChangeRef.current = onWalkStateChange;
  const onPreloadDoorRef = useRef(onPreloadDoor);
  onPreloadDoorRef.current = onPreloadDoor;

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Clean up any pending timers/RAFs on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
      clearTimeout(scrollTimerRef.current);
      cancelAnimationFrame(zoomRafRef.current);
    };
  }, []);

  // Initialize door hinge springs before any layout choreography uses them
  useLayoutEffect(() => {
    const ANG = 72;
    const created = DOORS.map((_, idx) => {
      let x = 0;
      let v = 0;
      let target = 0;
      let raf = 0;
      let lastTs = 0;

      const render = (val: number) => {
        const doorEl = doorRefs.current[idx];
        const shadeEl = shadeRefs.current[idx];
        const clamped = Math.max(0, val);
        if (doorEl) doorEl.style.transform = `rotateY(${(clamped * ANG).toFixed(2)}deg)`;
        // Mutate opacity directly on .door__shade instead of setting a CSS variable on .unit,
        // avoiding full subtree style recalculation during zoomed GPU transforms.
        if (shadeEl) shadeEl.style.opacity = (clamped * 0.5).toFixed(3);
      };

      const step = (now: number) => {
        const dt = lastTs ? Math.min(0.032, (now - lastTs) / 1000) : 1 / 60;
        lastTs = now;
        // Crisp, silky critically-damped hinge physics that settles cleanly before zoom begins
        const a = 240 * (target - x) - 24 * v;
        v += a * dt;
        x += v * dt;
        render(x);
        if (Math.abs(target - x) < 0.012 && Math.abs(v) < 0.02) {
          x = target;
          v = 0;
          render(x);
          raf = 0;
          lastTs = 0;
          return;
        }
        raf = requestAnimationFrame(step);
      };

      render(0);
      return {
        set(t: number) {
          target = t;
          if (!raf) {
            lastTs = 0;
            raf = requestAnimationFrame(step);
          }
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

  // Mobile pinned horizontal glide & dot index sync
  useEffect(() => {
    let rafId = 0;
    let lastIdx = -1;

    const syncMobile = () => {
      rafId = 0;
      const row = rowRef.current;
      if (window.innerWidth > 639.98) {
        if (row && row.style.transform) row.style.transform = '';
        return;
      }
      const sec = secRef.current;
      if (!sec || !row) return;
      const rect = sec.getBoundingClientRect();
      const total = Math.max(1, sec.offsetHeight - window.innerHeight);
      const prog = Math.min(1, Math.max(0, -rect.top / total));

      const first = unitRefs.current[0];
      const last = unitRefs.current[3];
      if (first && last) {
        const span = Math.max(0, last.offsetLeft - first.offsetLeft);
        row.style.transform = `translate3d(${(-prog * span).toFixed(2)}px, 0, 0)`;
      }

      const idx = Math.min(3, Math.round(prog * 3));
      if (idx !== lastIdx) {
        lastIdx = idx;
        setMobileIdx(idx);
      }
    };

    const scheduleSync = () => {
      if (!rafId) rafId = requestAnimationFrame(syncMobile);
    };

    syncMobile();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      cancelAnimationFrame(rafId);
    };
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
      if (!canHoverRef.current) return;

      if (idx < 0) {
        setActiveDoor(-1);
        setInfoVisible(false);
        springsRef.current.forEach((s) => s.set(0));
        return;
      }

      onPreloadDoorRef.current?.(idx);
      setActiveDoor(idx);
      springsRef.current.forEach((s, k) => s.set(k === idx ? 0.1 : 0));
      requestAnimationFrame(() => {
        positionInfoForDoor(idx);
        setInfoVisible(true);
      });
    },
    [positionInfoForDoor]
  );

  // Floating "Click to enter" badge — only updates transform while actively hovering a door
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    canHoverRef.current = mq.matches;
    const onMq = (e: MediaQueryListEvent) => {
      canHoverRef.current = e.matches;
    };
    mq.addEventListener?.('change', onMq);

    const badge = badgeRef.current;
    if (!badge) {
      return () => mq.removeEventListener?.('change', onMq);
    }

    const move = (e: PointerEvent) => {
      if (!hoveringDoorRef.current) return;
      badge.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      mq.removeEventListener?.('change', onMq);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  const enterDoor = useCallback(
    (idx: number) => {
      if (busyRef.current) return;
      const doorSpec = DOORS[idx];
      if (!doorSpec) return;

      const sec = secRef.current;
      const unitEl = unitRefs.current[idx];
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isDarkroom = Boolean(doorSpec.secret);

      onPreloadDoorRef.current?.(idx);
      busyRef.current = true;
      onWalkStateChangeRef.current?.(true);
      setActiveDoor(-1);
      setInfoVisible(false);
      unitEl?.classList.remove('on');
      badgeRef.current?.classList.remove('on');

      springsRef.current.forEach((s, k) => {
        if (k !== idx) s.set(0);
      });

      const beginOpenSequence = () => {
        if (!sec || !unitEl || reduced) {
          busyRef.current = false;
          onWalkStateChangeRef.current?.(false);
          onEnterRoute(doorSpec.slug);
          return;
        }

        // Pre-promote GPU layer during handle press so zoom starts with zero frame-0 hitch
        sec.classList.add('lift');
        unitEl.classList.add('press');
        schedule(() => unitEl.classList.remove('press'), 200);

        // Swing door crisply open right as the handle dips
        schedule(() => {
          springsRef.current[idx]?.set(1);
        }, 60);

        // Freeze the 3D door leaf right as it reaches full open so the high-scale GPU zoom
        // runs with zero preserve-3d child re-rasterization per frame.
        schedule(() => {
          springsRef.current[idx]?.snap(1);
          const target = measureDoorwayTarget(unitEl, sec);
          if (!target) {
            sec.classList.remove('lift');
            busyRef.current = false;
            onWalkStateChangeRef.current?.(false);
            onEnterRoute(doorSpec.slug);
            return;
          }

          sec.style.transformOrigin = `${target.originX.toFixed(2)}px ${target.originY.toFixed(2)}px`;
          sec.classList.add('through');

          const D = 560;
          const logScale = Math.log(target.sEnd);
          let t0 = 0;

          const step = (now: number) => {
            if (!t0) t0 = now;
            const p = Math.min(1, (now - t0) / D);
            const e = easeInOutCubic(p);
            const sc = Math.exp(logScale * e);
            const f = Math.min(1, e * 1.45);

            sec.style.transform = `translate3d(${(target.tx * f).toFixed(2)}px, ${(target.ty * f).toFixed(2)}px, 0) scale3d(${sc.toFixed(4)}, ${sc.toFixed(4)}, 1)`;

            // Dissolve seamlessly into the solid room light over the final 44% of zoom
            if (p > 0.52) {
              setDoorVeilImmediate(smoothstep(0.52, 0.96, p), isDarkroom);
            }

            if (p < 1) {
              zoomRafRef.current = requestAnimationFrame(step);
            } else {
              zoomRafRef.current = 0;
              // Hold the veil at 100% and keep the zoomed-in transform until the route swaps
              // so there is never a 1-frame flash of the unzoomed hallway.
              setDoorVeilImmediate(1, isDarkroom);
              onEnterRoute(doorSpec.slug);
            }
          };

          zoomRafRef.current = requestAnimationFrame(step);
        }, 300);
      };

      // If entering the secret 5th door while hidden, slide it into view first
      if (doorSpec.secret && !secretRevealedRef.current) {
        secretRevealedRef.current = true;
        setSecretRevealed(true);
        sec?.classList.add('reveal');
        schedule(beginOpenSequence, reduced ? 0 : 420);
      } else {
        beginOpenSequence();
      }
    },
    [onEnterRoute, schedule]
  );

  enterDoorRef.current = enterDoor;

  useImperativeHandle(
    ref,
    () => ({
      openDoor(index: number) {
        if (busyRef.current) return;
        const sec = secRef.current;
        if (!sec) return;
        clearTimeout(scrollTimerRef.current);

        const mt = parseFloat(getComputedStyle(sec).marginTop) || 0;
        const targetTop = sec.getBoundingClientRect().top + window.scrollY + Math.max(0, -mt);
        const dist = Math.abs(window.scrollY - targetTop);
        const dur = computeDoorScrollDuration(dist);

        if (dur > 0) {
          scrollToTarget(targetTop, { duration: dur });
          scrollTimerRef.current = window.setTimeout(() => {
            scrollTimerRef.current = 0;
            enterDoorRef.current(index);
          }, Math.round(dur * 1000) + 25);
        } else {
          enterDoorRef.current(index);
        }
      },
    }),
    []
  );

  // Returning from inside a door: step smoothly backward out of the doorway, then optionally enter the next door
  useLayoutEffect(() => {
    if (!pendingFlow) return;
    const sec = secRef.current;
    if (!sec) return;

    const { fromIndex, toIndex } = pendingFlow;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Reset any prior transform & align hallway cleanly in BOTH native scroll and Lenis
    sec.style.transform = '';
    sec.style.transformOrigin = '';
    sec.classList.remove('pre', 'through', 'lift');
    sec.classList.add('in');
    const mt = parseFloat(getComputedStyle(sec).marginTop) || 0;
    const targetTop = sec.offsetTop + Math.max(0, -mt);
    window.scrollTo({ top: targetTop, behavior: 'auto' });
    scrollToTarget(targetTop, { immediate: true });

    if (fromIndex === null || fromIndex < 0 || !unitRefs.current[fromIndex] || reduced) {
      onFlowCompleteRef.current?.();
      if (toIndex !== null && toIndex >= 0) {
        let cancelled = false;
        void fadeDoorVeil(0, reduced ? 0 : 220).then(() => {
          if (!cancelled) enterDoorRef.current(toIndex);
        });
        return () => {
          cancelled = true;
        };
      }
      void fadeDoorVeil(0, reduced ? 0 : 240);
      onWalkStateChangeRef.current?.(false);
      return;
    }

    const fromUnit = unitRefs.current[fromIndex]!;
    const fromDoor = DOORS[fromIndex];
    const isDarkroom = Boolean(fromDoor?.secret);

    if (fromDoor?.secret) {
      secretRevealedRef.current = true;
      sec.classList.add('reveal');
      setSecretRevealed(true);
    }

    busyRef.current = true;
    onWalkStateChangeRef.current?.(true);

    // Snap door open synchronously before paint so the doorway frame aligns behind the veil
    springsRef.current[fromIndex]?.snap(1);
    fromUnit.classList.remove('on');

    const target = measureDoorwayTarget(fromUnit, sec);
    if (!target) {
      springsRef.current[fromIndex]?.snap(0);
      busyRef.current = false;
      void fadeDoorVeil(0, 220);
      onWalkStateChangeRef.current?.(false);
      onFlowCompleteRef.current?.();
      if (toIndex !== null && toIndex >= 0) enterDoorRef.current(toIndex);
      return;
    }

    sec.style.transformOrigin = `${target.originX.toFixed(2)}px ${target.originY.toFixed(2)}px`;
    sec.classList.add('through', 'lift');
    sec.style.transform = `translate3d(${target.tx.toFixed(2)}px, ${target.ty.toFixed(2)}px, 0) scale3d(${target.sEnd.toFixed(4)}, ${target.sEnd.toFixed(4)}, 1)`;

    // Keep veil solid until first animated frame starts pulling back
    setDoorVeilImmediate(1, isDarkroom);

    let rafId = 0;
    let nextTimer = 0;
    let closeStarted = false;
    let veilCleared = false;
    let t0 = 0;
    const D = toIndex !== null ? 520 : 600;
    const logScale = Math.log(target.sEnd);

    const stepOut = (now: number) => {
      if (!t0) t0 = now;
      const elapsed = Math.min(1, (now - t0) / D);
      const p = 1 - elapsed;
      const e = easeInOutCubic(p);
      const sc = Math.exp(logScale * e);
      const f = Math.min(1, e * 1.45);

      sec.style.transform = `translate3d(${(target.tx * f).toFixed(2)}px, ${(target.ty * f).toFixed(2)}px, 0) scale3d(${sc.toFixed(4)}, ${sc.toFixed(4)}, 1)`;

      // Smoothly melt the room veil away during the first 38% of stepping out
      if (elapsed <= 0.38) {
        setDoorVeilImmediate(1 - smoothstep(0, 0.38, elapsed), isDarkroom);
      } else if (!veilCleared) {
        veilCleared = true;
        setDoorVeilImmediate(0, isDarkroom);
      }

      // Swing the door shut once scale has eased down near 1x to avoid mid-zoom 3D re-rasterization
      if (!closeStarted && elapsed >= 0.62) {
        closeStarted = true;
        springsRef.current[fromIndex]?.set(0);
        if (toIndex === null) {
          onWalkStateChangeRef.current?.(false);
        }
      }

      if (elapsed < 1) {
        rafId = requestAnimationFrame(stepOut);
      } else {
        if (!veilCleared) setDoorVeilImmediate(0, isDarkroom);
        sec.style.transform = '';
        sec.style.transformOrigin = '';
        sec.classList.remove('through', 'lift');
        if (fromDoor?.secret && (toIndex === null || !DOORS[toIndex]?.secret)) {
          secretRevealedRef.current = false;
          setSecretRevealed(false);
        }
        busyRef.current = false;

        if (toIndex !== null && toIndex >= 0) {
          // Brief rhythmic beat in the hallway before stepping straight into the next door
          nextTimer = window.setTimeout(() => {
            onFlowCompleteRef.current?.();
            enterDoorRef.current(toIndex);
          }, 60);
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

            <ul className="doors__row" ref={rowRef}>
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
                      onPointerEnter={(e) => {
                        hoveringDoorRef.current = true;
                        handleHoverDoor(idx);
                        if (!busyRef.current && badgeRef.current) {
                          badgeRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
                          badgeRef.current.classList.add('on');
                        }
                      }}
                      onPointerLeave={() => {
                        hoveringDoorRef.current = false;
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
                          <span
                            className="door__shade"
                            ref={(el) => {
                              shadeRefs.current[idx] = el;
                            }}
                          />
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
