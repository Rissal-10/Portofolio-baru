import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnalyticsBanner } from './components/AnalyticsBanner';
import { DoorsSection, type DoorsHandle, type PendingDoorFlow } from './components/DoorsSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Preloader } from './components/Preloader';
import { PullCord } from './components/PullCord';
import { StorySection } from './components/StorySection';
import { fadeDoorVeil, registerDoorVeil } from './utils/doorVeil';
import {
  DOORS,
  getRoutePath,
  resolveRoute,
  shouldJumpToWorks,
  type RouteView,
} from './utils/portfolioLogic';
import {
  destroySmoothScroll,
  initSmoothScroll,
  resizeSmoothScroll,
  scrollToTarget,
  syncScrollLock,
} from './utils/smoothScroll';

// Code-split heavy work rooms and modals so the initial home bundle stays fast and lightweight
const loadStackPage = () =>
  import('./pages/StackPortfolioPage').then((m) => ({ default: m.StackPortfolioPage }));
const loadGraphicPage = () =>
  import('./pages/GraphicDesignPage').then((m) => ({ default: m.GraphicDesignPage }));
const loadPhotoPage = () =>
  import('./pages/PhotographyPage').then((m) => ({ default: m.PhotographyPage }));
const loadLegalPage = () =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }));
const loadHoloModal = () =>
  import('./components/HoloCardModal').then((m) => ({ default: m.HoloCardModal }));
const loadContactModal = () =>
  import('./components/ContactModal').then((m) => ({ default: m.ContactModal }));

const StackPortfolioPage = lazy(loadStackPage);
const GraphicDesignPage = lazy(loadGraphicPage);
const PhotographyPage = lazy(loadPhotoPage);
const LegalPage = lazy(loadLegalPage);
const HoloCardModal = lazy(loadHoloModal);
const ContactModal = lazy(loadContactModal);

function preloadRouteChunk(route: RouteView): void {
  if (route === 'web-developer' || route === 'app-developer' || route === 'ui-ux-designer') {
    void loadStackPage();
  } else if (route === 'graphic-designer') {
    void loadGraphicPage();
  } else if (route === 'photographer') {
    void loadPhotoPage();
  } else if (route === 'legal') {
    void loadLegalPage();
  }
}

/**
 * Mounted inside the same <Suspense> boundary as the lazy destination room so the
 * transition veil never lifts until the destination page has actually resolved and painted.
 */
function DoorArrivalRelease({
  routeKey,
  onReveal,
}: {
  routeKey: RouteView;
  onReveal: () => void;
}) {
  const onRevealRef = useRef(onReveal);
  onRevealRef.current = onReveal;

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        onRevealRef.current();
        void fadeDoorVeil(0, 320);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [routeKey]);

  return null;
}

export default function App() {
  const [view, setView] = useState<RouteView>(() =>
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : 'home'
  );
  const [initialWorkJump] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? shouldJumpToWorks(window.location.pathname, window.location.hash)
      : false
  );
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.dataset.mode === 'dark') {
      return 'dark';
    }
    return 'light';
  });
  const [holoOpen, setHoloOpen] = useState(false);
  const [holoMounted, setHoloMounted] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactMounted, setContactMounted] = useState(false);
  const [walkingDoor, setWalkingDoor] = useState(false);
  const [pendingDoorFlow, setPendingDoorFlow] = useState<PendingDoorFlow | null>(null);
  const [enteredViaDoor, setEnteredViaDoor] = useState(false);

  const doorsRef = useRef<DoorsHandle>(null);
  const transitioningRef = useRef(false);

  // Initialize Lenis silky wheel scrolling (matching reference)
  useEffect(() => {
    initSmoothScroll();
    return () => destroySmoothScroll();
  }, []);

  // Re-measure Lenis scroll bounds on route changes
  useEffect(() => {
    const id = requestAnimationFrame(() => resizeSmoothScroll());
    const t = window.setTimeout(() => resizeSmoothScroll(), 260);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(t);
    };
  }, [view]);

  // Sync browser back/forward navigation & recover veil state cleanly
  useEffect(() => {
    const onPop = () => {
      transitioningRef.current = false;
      setPendingDoorFlow(null);
      setWalkingDoor(false);
      setEnteredViaDoor(false);
      void fadeDoorVeil(0, 180);
      setView(resolveRoute(window.location.pathname));
      if (shouldJumpToWorks(window.location.pathname, window.location.hash)) {
        requestAnimationFrame(() => {
          const el = document.getElementById('works');
          if (el) scrollToTarget(el, { immediate: true });
        });
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!initialWorkJump || view !== 'home') return;
    const el = document.getElementById('works');
    if (el) {
      const mt = parseFloat(getComputedStyle(el).marginTop) || 0;
      scrollToTarget(el.offsetTop + Math.max(0, -mt), { immediate: true });
    }
  }, [initialWorkJump, view]);

  // Keep body & Lenis scroll lock in sync when overlays, door walk, or 2D photo wall are active
  useEffect(() => {
    const overlayLocked = holoOpen || contactOpen;
    if (overlayLocked) {
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.removeProperty('overflow');
    }
    syncScrollLock(overlayLocked || walkingDoor || view === 'photographer');
  }, [holoOpen, contactOpen, walkingDoor, view]);

  const preloadDoor = useCallback((doorIndex: number) => {
    const target = DOORS[doorIndex];
    if (target) preloadRouteChunk(target.slug);
  }, []);

  const preloadContact = useCallback(() => {
    void loadContactModal();
  }, []);

  const openHolo = useCallback(() => {
    void loadHoloModal();
    setHoloMounted(true);
    setHoloOpen(true);
  }, []);

  const openContact = useCallback(() => {
    void loadContactModal();
    setContactMounted(true);
    setContactOpen(true);
  }, []);

  const navigateToView = useCallback((nextView: RouteView, hash?: string, viaDoor = false) => {
    preloadRouteChunk(nextView);
    const path = getRoutePath(nextView) + (hash ? `#${hash}` : '');
    try {
      window.history.pushState({ view: nextView }, '', path);
    } catch {
      // ignore history errors
    }
    setEnteredViaDoor(viaDoor);
    setView(nextView);
    if (hash) {
      setTimeout(() => {
        resizeSmoothScroll();
        const el = document.getElementById(hash);
        if (el) scrollToTarget(el, { duration: 1.1 });
      }, 70);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
      scrollToTarget(0, { immediate: true });
    }
  }, []);

  const handleEnterFromDoor = useCallback(
    (slug: RouteView) => {
      navigateToView(slug, undefined, true);
    },
    [navigateToView]
  );

  const handleRoomReveal = useCallback(() => {
    setWalkingDoor(false);
  }, []);

  const toggleMode = useCallback(() => {
    const next: 'light' | 'dark' = mode === 'dark' ? 'light' : 'dark';
    const apply = () => {
      if (next === 'dark') {
        document.documentElement.dataset.mode = 'dark';
      } else {
        delete document.documentElement.dataset.mode;
      }
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', next === 'dark' ? '#1A1818' : '#EEEAE6');
      try {
        localStorage.setItem('rishi-mode', next);
      } catch {
        // ignore storage errors
      }
      setMode(next);
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && 'startViewTransition' in document) {
      (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(
        apply
      );
    } else {
      apply();
    }
  }, [mode]);

  const handleNavigateHome = useCallback(
    (sectionId?: string) => {
      if (transitioningRef.current) return;
      if (view !== 'home') {
        void fadeDoorVeil(0, 160);
        setWalkingDoor(false);
        navigateToView('home', sectionId === 'home' ? undefined : sectionId, false);
        return;
      }
      if (!sectionId || sectionId === 'home') {
        scrollToTarget(0, { duration: 1.1 });
      } else {
        const el = document.getElementById(sectionId);
        if (el) scrollToTarget(el, { duration: 1.1 });
      }
    },
    [view, navigateToView]
  );

  const handleOpenDoor = useCallback(
    (doorIndex: number) => {
      if (transitioningRef.current) return;
      const target = DOORS[doorIndex];
      if (!target) return;
      preloadRouteChunk(target.slug);

      if (view === 'home' && doorsRef.current) {
        doorsRef.current.openDoor(doorIndex);
        return;
      }

      const currentDoorIdx = DOORS.findIndex((d) => d.slug === view);
      if (currentDoorIdx >= 0 && currentDoorIdx === doorIndex) {
        scrollToTarget(0, { duration: 1.0 });
        return;
      }

      transitioningRef.current = true;
      setWalkingDoor(true);
      const isLeavingPhoto = view === 'photographer';

      void fadeDoorVeil(1, 190, isLeavingPhoto).then(() => {
        setEnteredViaDoor(false);
        setPendingDoorFlow({
          fromIndex: currentDoorIdx >= 0 ? currentDoorIdx : null,
          toIndex: doorIndex,
        });
        try {
          window.history.pushState({ view: 'home' }, '', '/home#works');
        } catch {
          // ignore history errors
        }
        setView('home');
        transitioningRef.current = false;
      });
    },
    [view]
  );

  const handleSeeWork = useCallback(() => {
    if (transitioningRef.current) return;
    if (view !== 'home') {
      navigateToView('home', 'works', false);
    } else {
      const el = document.getElementById('works');
      if (el) scrollToTarget(el, { duration: 1.1 });
    }
  }, [view, navigateToView]);

  const handleBackToDoors = useCallback(() => {
    if (transitioningRef.current) return;
    const currentDoorIdx = DOORS.findIndex((d) => d.slug === view);
    if (currentDoorIdx >= 0) {
      transitioningRef.current = true;
      setWalkingDoor(true);
      const isLeavingPhoto = view === 'photographer';

      void fadeDoorVeil(1, 190, isLeavingPhoto).then(() => {
        setEnteredViaDoor(false);
        setPendingDoorFlow({ fromIndex: currentDoorIdx, toIndex: null });
        try {
          window.history.pushState({ view: 'home' }, '', '/home#works');
        } catch {
          // ignore history errors
        }
        setView('home');
        transitioningRef.current = false;
      });
      return;
    }
    navigateToView('home', 'works', false);
  }, [view, navigateToView]);

  const handleFlowComplete = useCallback(() => {
    setPendingDoorFlow(null);
  }, []);

  const handleReady = useCallback(() => {
    setReady(true);
  }, []);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <Preloader skipCurtain={view !== 'home' || initialWorkJump} onReady={handleReady} />

      <div id="doorVeil" className="door-veil" ref={registerDoorVeil} aria-hidden="true" />

      {view !== 'photographer' && (
        <>
          <Header
            currentView={view}
            away={walkingDoor}
            onNavigateHome={handleNavigateHome}
            onOpenDoor={handleOpenDoor}
            onOpenContact={openContact}
            onPreloadDoor={preloadDoor}
            onPreloadContact={preloadContact}
          />
          <PullCord
            mode={mode}
            away={walkingDoor}
            ready={ready}
            onToggleMode={toggleMode}
          />
        </>
      )}

      {view === 'home' && (
        <main id="main">
          <Hero
            ready={ready}
            onOpenHolo={openHolo}
            onOpenContact={openContact}
            onSeeWork={handleSeeWork}
          />
          <DoorsSection
            ref={doorsRef}
            pendingFlow={pendingDoorFlow}
            onFlowComplete={handleFlowComplete}
            onEnterRoute={handleEnterFromDoor}
            onWalkStateChange={setWalkingDoor}
            onPreloadDoor={preloadDoor}
          />
          <StorySection />
        </main>
      )}

      {view !== 'home' && (
        <Suspense fallback={null}>
          {(view === 'web-developer' || view === 'app-developer' || view === 'ui-ux-designer') && (
            <StackPortfolioPage
              kind={view}
              skipGlow={enteredViaDoor}
              onBackToDoors={handleBackToDoors}
            />
          )}

          {view === 'graphic-designer' && (
            <GraphicDesignPage skipGlow={enteredViaDoor} onBackToDoors={handleBackToDoors} />
          )}

          {view === 'photographer' && (
            <PhotographyPage onBackToDoors={handleBackToDoors} />
          )}

          {view === 'legal' && <LegalPage onBackHome={() => navigateToView('home')} />}

          <DoorArrivalRelease routeKey={view} onReveal={handleRoomReveal} />
        </Suspense>
      )}

      {view !== 'photographer' && (
        <Footer
          onOpenContact={openContact}
          onSeeWork={handleSeeWork}
          onOpenDoor={handleOpenDoor}
          onNavigateHome={handleNavigateHome}
          onOpenRoute={(route) => navigateToView(route)}
        />
      )}

      <Suspense fallback={null}>
        {holoMounted && <HoloCardModal open={holoOpen} onClose={() => setHoloOpen(false)} />}
        {contactMounted && (
          <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
        )}
      </Suspense>

      <AnalyticsBanner onOpenLegal={() => navigateToView('legal')} />
    </>
  );
}
