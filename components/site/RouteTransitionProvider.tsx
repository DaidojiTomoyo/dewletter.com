"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

interface RouteTransitionContextValue {
  isTransitioning: boolean;
  navigateTo: (href: string) => void;
}

const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  isTransitioning: false,
  navigateTo: () => {},
});

export function useRouteTransition() {
  return useContext(RouteTransitionContext);
}

const GALLERY_EASE = [0.22, 1, 0.36, 1] as const;

type VeilPhase = "idle" | "veiling" | "revealing";

function normalizePath(p: string | null | undefined): string {
  if (!p) return "/";
  const clean = p.split("?")[0].split("#")[0].replace(/\/+$/, "");
  return clean || "/";
}

/**
 * Quiet museum cross-dissolve + top 1px hairline loading sweep across route changes.
 * Keeps the fixed header anchored while dissolving page scenes at 0.28s cubic-bezier(.22, 1, .36, 1).
 */
export function RouteTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<VeilPhase>("idle");

  const originPathRef = useRef<string | null>(null);
  const targetPathRef = useRef<string | null>(null);
  const pushTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const finishReveal = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    setPhase("revealing");
    revealTimerRef.current = window.setTimeout(() => {
      revealTimerRef.current = null;
      originPathRef.current = null;
      targetPathRef.current = null;
      setPhase("idle");
    }, 300);
  }, []);

  useEffect(() => {
    if (!targetPathRef.current || !originPathRef.current) return;
    const currentClean = normalizePath(pathname);
    if (currentClean !== originPathRef.current) {
      targetPathRef.current = null;
      originPathRef.current = null;
      const raf = window.requestAnimationFrame(() => {
        finishReveal();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [finishReveal, pathname]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const navigateTo = useCallback(
    (href: string) => {
      const targetClean = normalizePath(href);
      const currentClean = normalizePath(pathname);

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion || targetClean === currentClean) {
        router.push(href);
        return;
      }

      if (phase !== "idle") return;

      clearTimers();
      originPathRef.current = currentClean;
      targetPathRef.current = targetClean;
      setPhase("veiling");

      pushTimerRef.current = window.setTimeout(() => {
        pushTimerRef.current = null;
        router.push(href);
      }, 210);

      fallbackTimerRef.current = window.setTimeout(() => {
        fallbackTimerRef.current = null;
        if (targetPathRef.current) {
          targetPathRef.current = null;
          originPathRef.current = null;
          finishReveal();
        }
      }, 1200);
    },
    [clearTimers, finishReveal, pathname, phase, router]
  );

  const value = useMemo<RouteTransitionContextValue>(
    () => ({
      isTransitioning: phase !== "idle",
      navigateTo,
    }),
    [navigateTo, phase]
  );

  return (
    <RouteTransitionContext.Provider value={value}>
      {children}

      <AnimatePresence>
        {phase !== "idle" ? (
          <div
            key="gallery-route-veil"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-30"
          >
            {/* Top 1px Hairline Loading Sweep */}
            <div className="fixed inset-x-0 top-0 z-50 h-px overflow-hidden bg-line">
              <div className="hairline-sweep-bar h-full w-1/2 bg-ink" />
            </div>

            {/* Quiet Gallery Cross-Dissolve Veil below fixed Topbar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === "revealing" ? 0 : 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: GALLERY_EASE }}
              className="absolute inset-0 bg-bg"
            />
          </div>
        ) : null}
      </AnimatePresence>
    </RouteTransitionContext.Provider>
  );
}
