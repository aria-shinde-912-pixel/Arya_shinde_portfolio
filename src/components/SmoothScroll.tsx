import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import Lenis from 'lenis';
import { ensureGsapPlugins, gsap, prefersReducedMotion, ScrollTrigger } from '../lib/gsap';

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement) => void;
  pause: () => void;
  resume: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: (target) => {
    if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  },
  pause: () => {},
  resume: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    ensureGsapPlugins();

    if (prefersReducedMotion()) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    lenisRef.current = lenis;

    const handleScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', handleScroll);

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    let cancelled = false;
    let refreshTimer: number | null = null;
    const scheduleRefresh = () => {
      if (cancelled) return;
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        if (!cancelled) ScrollTrigger.refresh();
      }, 120);
    };

    const handleLoadRefresh = () => scheduleRefresh();
    window.addEventListener('load', handleLoadRefresh, { once: true });
    window.addEventListener('resize', handleLoadRefresh, { passive: true });
    document.fonts?.ready?.then(() => scheduleRefresh());

    // Refresh once critical hero/gallery images finish decoding
    const pendingImgs = Array.from(document.querySelectorAll('img')).filter(
      (img) => !img.complete,
    );
    pendingImgs.forEach((img) => {
      img.addEventListener('load', scheduleRefresh, { once: true });
      img.addEventListener('error', scheduleRefresh, { once: true });
    });

    return () => {
      cancelled = true;
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      window.removeEventListener('load', handleLoadRefresh);
      window.removeEventListener('resize', handleLoadRefresh);
      pendingImgs.forEach((img) => {
        img.removeEventListener('load', scheduleRefresh);
        img.removeEventListener('error', scheduleRefresh);
      });
      lenis.off('scroll', handleScroll);
      gsap.ticker.remove(tickerCb);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target: string | number | HTMLElement) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, {
        offset: typeof target === 'number' ? 0 : -24,
        duration: 1.05,
      });
      return;
    }

    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const pause = useCallback(() => {
    lenisRef.current?.stop();
    document.documentElement.style.overflow = 'hidden';
  }, []);

  const resume = useCallback(() => {
    document.documentElement.style.overflow = '';
    lenisRef.current?.start();
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, pause, resume }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
