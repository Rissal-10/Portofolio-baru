import { useCallback, useEffect, useRef, useState } from 'react';
import { AnalyticsBanner } from './components/AnalyticsBanner';
import { ContactModal } from './components/ContactModal';
import { DoorsSection, type DoorsHandle, type PendingDoorFlow } from './components/DoorsSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HoloCardModal } from './components/HoloCardModal';
import { Preloader } from './components/Preloader';
import { PullCord } from './components/PullCord';
import { StorySection } from './components/StorySection';
import { GraphicDesignPage } from './pages/GraphicDesignPage';
import { LegalPage } from './pages/LegalPage';
import { PhotographyPage } from './pages/PhotographyPage';
import { StackPortfolioPage } from './pages/StackPortfolioPage';
import { DOORS, getRoutePath, resolveRoute, type RouteView } from './utils/portfolioLogic';

export default function App() {
  const [view, setView] = useState<RouteView>(() =>
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : 'home'
  );
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.dataset.mode === 'dark') {
      return 'dark';
    }
    return 'light';
  });
  const [holoOpen, setHoloOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [walkingDoor, setWalkingDoor] = useState(false);
  const [pendingDoorFlow, setPendingDoorFlow] = useState<PendingDoorFlow | null>(null);

  const doorsRef = useRef<DoorsHandle>(null);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPop = () => {
      setView(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Keep body scroll lock in sync when overlays open
  useEffect(() => {
    const locked = holoOpen || contactOpen;
    if (locked) {
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.removeProperty('overflow');
    }
  }, [holoOpen, contactOpen]);

  const navigateToView = useCallback((nextView: RouteView, hash?: string) => {
    const path = getRoutePath(nextView) + (hash ? `#${hash}` : '');
    try {
      window.history.pushState({ view: nextView }, '', path);
    } catch {
      // ignore history errors
    }
    setView(nextView);
    if (hash) {
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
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
      if (view !== 'home') {
        navigateToView('home', sectionId === 'home' ? undefined : sectionId);
        return;
      }
      if (!sectionId || sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [view, navigateToView]
  );

  const handleOpenDoor = useCallback(
    (doorIndex: number) => {
      const target = DOORS[doorIndex];
      if (!target) return;
      if (view === 'home' && doorsRef.current) {
        doorsRef.current.openDoor(doorIndex);
        return;
      }

      const currentDoorIdx = DOORS.findIndex((d) => d.slug === view);
      if (currentDoorIdx >= 0 && currentDoorIdx === doorIndex) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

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
    },
    [view]
  );

  const handleSeeWork = useCallback(() => {
    if (view !== 'home') {
      navigateToView('home', 'works');
    } else {
      document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [view, navigateToView]);

  const handleBackToDoors = useCallback(() => {
    const currentDoorIdx = DOORS.findIndex((d) => d.slug === view);
    if (currentDoorIdx >= 0) {
      setPendingDoorFlow({ fromIndex: currentDoorIdx, toIndex: null });
      try {
        window.history.pushState({ view: 'home' }, '', '/home#works');
      } catch {
        // ignore history errors
      }
      setView('home');
      return;
    }
    navigateToView('home', 'works');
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

      <Preloader skipCurtain={view !== 'home'} onReady={handleReady} />

      {view !== 'photographer' && (
        <>
          <Header
            currentView={view}
            away={walkingDoor}
            onNavigateHome={handleNavigateHome}
            onOpenDoor={handleOpenDoor}
            onOpenContact={() => setContactOpen(true)}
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
            onOpenHolo={() => setHoloOpen(true)}
            onOpenContact={() => setContactOpen(true)}
            onSeeWork={handleSeeWork}
          />
          <DoorsSection
            ref={doorsRef}
            pendingFlow={pendingDoorFlow}
            onFlowComplete={handleFlowComplete}
            onEnterRoute={navigateToView}
            onWalkStateChange={setWalkingDoor}
          />
          <StorySection />
        </main>
      )}

      {(view === 'web-developer' || view === 'app-developer' || view === 'ui-ux-designer') && (
        <StackPortfolioPage kind={view} onBackToDoors={handleBackToDoors} />
      )}

      {view === 'graphic-designer' && (
        <GraphicDesignPage onBackToDoors={handleBackToDoors} />
      )}

      {view === 'photographer' && (
        <PhotographyPage onBackToDoors={handleBackToDoors} />
      )}

      {view === 'legal' && <LegalPage onBackHome={() => navigateToView('home')} />}

      {view !== 'photographer' && (
        <Footer
          onOpenContact={() => setContactOpen(true)}
          onSeeWork={handleSeeWork}
          onOpenDoor={handleOpenDoor}
          onNavigateHome={handleNavigateHome}
          onOpenRoute={(route) => navigateToView(route)}
        />
      )}

      <HoloCardModal open={holoOpen} onClose={() => setHoloOpen(false)} />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      <AnalyticsBanner onOpenLegal={() => navigateToView('legal')} />
    </>
  );
}
