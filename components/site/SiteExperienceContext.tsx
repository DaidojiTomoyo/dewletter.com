"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { SakuraAtmosphere } from "@/lib/i18n";

const STORAGE_KEY = "dewletter-sakura-mode";

export type StageRouteMode = "home" | "projects" | "about" | "other";

export interface BreezeBurstEvent {
  /** Normalized viewport x in [0, 1] */
  nx: number;
  /** Normalized viewport y in [0, 1] */
  ny: number;
  /** Monotonic burst counter */
  seq: number;
}

interface SiteExperienceContextValue {
  atmosphere: SakuraAtmosphere;
  setAtmosphere: (mode: SakuraAtmosphere) => void;
  toggleAtmosphere: () => void;
  routeMode: StageRouteMode;
  progressRef: MutableRefObject<number>;
  veilDimRef: MutableRefObject<number>;
  breezeRef: MutableRefObject<BreezeBurstEvent>;
  triggerBreeze: (nx?: number, ny?: number) => void;
}

const SiteExperienceContext = createContext<SiteExperienceContextValue | null>(
  null
);

export function applyAtmosphereAttr(mode: SakuraAtmosphere) {
  if (typeof document === "undefined") return;
  if (mode === "dawn") {
    document.documentElement.setAttribute("data-atmosphere", "dawn");
  } else {
    document.documentElement.removeAttribute("data-atmosphere");
  }
}

function resolveRouteMode(pathname: string | null): StageRouteMode {
  if (!pathname) return "home";
  const clean = pathname.replace(/\/+$/, "");
  if (clean === "" || clean === "/zh" || clean === "/en") return "home";
  if (clean.endsWith("/projects")) return "projects";
  if (clean.endsWith("/about")) return "about";
  return "other";
}

export function SiteExperienceProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const routeMode = useMemo(() => resolveRouteMode(pathname), [pathname]);

  const [atmosphere, setAtmosphereState] = useState<SakuraAtmosphere>("night");
  const progressRef = useRef<number>(0);
  const veilDimRef = useRef<number>(0);
  const breezeRef = useRef<BreezeBurstEvent>({ nx: 0.35, ny: 0.42, seq: 0 });

  const setAtmosphere = useCallback((next: SakuraAtmosphere) => {
    setAtmosphereState(next);
    applyAtmosphereAttr(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore private browsing storage restrictions
    }
  }, []);

  const toggleAtmosphere = useCallback(() => {
    setAtmosphereState((prev) => {
      const next: SakuraAtmosphere = prev === "night" ? "dawn" : "night";
      applyAtmosphereAttr(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const triggerBreeze = useCallback((nx = 0.38, ny = 0.44) => {
    breezeRef.current = {
      nx: Math.max(0, Math.min(1, nx)),
      ny: Math.max(0, Math.min(1, ny)),
      seq: breezeRef.current.seq + 1,
    };
  }, []);

  // Hydrate saved atmosphere once on mount without mismatching SSR
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dawn") {
        applyAtmosphereAttr("dawn");
        window.requestAnimationFrame(() => setAtmosphereState("dawn"));
      } else {
        applyAtmosphereAttr("night");
      }
    } catch {
      // Ignore
    }
  }, []);

  // Route-driven ambient scroll/bloom & calm backdrop veil calibration
  useEffect(() => {
    function syncScroll() {
      const vh = Math.max(1, window.innerHeight);
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const ratio = Math.max(0, Math.min(1, scrollY / maxScroll));

      if (routeMode === "home") {
        progressRef.current = ratio;
        // Keep Hero 100% vivid (0 dim), then gently soften tree brightness behind exhibition plates
        const dimStart = vh * 0.48;
        const dimEnd = vh * 1.15;
        const dimT = Math.max(
          0,
          Math.min(1, (scrollY - dimStart) / Math.max(1, dimEnd - dimStart))
        );
        veilDimRef.current = dimT * 0.42;
      } else if (routeMode === "projects") {
        progressRef.current = 0.8 + ratio * 0.14;
        veilDimRef.current = 0.56;
      } else if (routeMode === "about") {
        progressRef.current = 0.92;
        veilDimRef.current = 0.12;
      } else {
        progressRef.current = 0.35;
        veilDimRef.current = 0.28;
      }
    }

    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
    };
  }, [routeMode]);

  // Delightful ambient interaction: clicking open canvas space stirs a gentle cherry petal gust
  useEffect(() => {
    function handleOpenClick(event: MouseEvent) {
      if (event.button !== 0) return;
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(
          'a, button, input, textarea, select, iframe, [role="button"], [role="tab"], [data-no-breeze]'
        )
      ) {
        return;
      }
      const nx = event.clientX / Math.max(1, window.innerWidth);
      const ny = event.clientY / Math.max(1, window.innerHeight);
      triggerBreeze(nx, ny);
    }

    window.addEventListener("click", handleOpenClick, { passive: true });
    return () => window.removeEventListener("click", handleOpenClick);
  }, [triggerBreeze]);

  const value = useMemo<SiteExperienceContextValue>(
    () => ({
      atmosphere,
      setAtmosphere,
      toggleAtmosphere,
      routeMode,
      progressRef,
      veilDimRef,
      breezeRef,
      triggerBreeze,
    }),
    [atmosphere, setAtmosphere, toggleAtmosphere, routeMode, triggerBreeze]
  );

  return (
    <SiteExperienceContext.Provider value={value}>
      {children}
    </SiteExperienceContext.Provider>
  );
}

export function useSiteExperience() {
  const ctx = useContext(SiteExperienceContext);
  if (!ctx) {
    throw new Error(
      "useSiteExperience must be used inside SiteExperienceProvider"
    );
  }
  return ctx;
}
