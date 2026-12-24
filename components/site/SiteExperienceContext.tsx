"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ExhibitionView, GalleryTheme } from "@/lib/i18n";

const THEME_STORAGE_KEY = "dewletter-gallery-theme";

interface SiteExperienceContextValue {
  theme: GalleryTheme;
  setTheme: (next: GalleryTheme) => void;
  toggleTheme: () => void;
  homeView: ExhibitionView;
  setHomeView: (next: ExhibitionView) => void;
  bootReady: boolean;
  markBootReady: () => void;
  wechatOpen: boolean;
  openWechat: () => void;
  closeWechat: () => void;
}

const SiteExperienceContext = createContext<SiteExperienceContextValue | null>(
  null
);

export function applyThemeAttr(theme: GalleryTheme) {
  if (typeof document === "undefined") return;
  if (theme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
}

export function SiteExperienceProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<GalleryTheme>("dark");
  const [homeView, setHomeView] = useState<ExhibitionView>("gallery");
  const [bootReady, setBootReady] = useState(false);
  const [wechatOpen, setWechatOpen] = useState(false);

  useEffect(() => {
    applyThemeAttr(theme);
  }, [theme]);

  useEffect(() => {
    let raf = 0;
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        raf = window.requestAnimationFrame(() => {
          setThemeState(saved);
        });
      }
    } catch {
      // Ignore storage restrictions
    }
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const setTheme = useCallback((next: GalleryTheme) => {
    setThemeState(next);
    applyThemeAttr(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: GalleryTheme = prev === "dark" ? "light" : "dark";
      applyThemeAttr(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const markBootReady = useCallback(() => {
    if (typeof document !== "undefined") {
      document.documentElement.removeAttribute("data-booting");
    }
    setBootReady(true);
  }, []);

  const openWechat = useCallback(() => {
    setWechatOpen(true);
  }, []);

  const closeWechat = useCallback(() => {
    setWechatOpen(false);
  }, []);

  const value = useMemo<SiteExperienceContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      homeView,
      setHomeView,
      bootReady,
      markBootReady,
      wechatOpen,
      openWechat,
      closeWechat,
    }),
    [
      bootReady,
      closeWechat,
      homeView,
      markBootReady,
      openWechat,
      setTheme,
      theme,
      toggleTheme,
      wechatOpen,
    ]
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
