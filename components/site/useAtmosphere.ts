"use client";

import { useCallback, useEffect, useState } from "react";
import type { SakuraAtmosphere } from "@/lib/i18n";

const STORAGE_KEY = "dewletter-sakura-mode";

export function applyAtmosphereAttr(mode: SakuraAtmosphere) {
  if (typeof document === "undefined") return;
  if (mode === "dawn") {
    document.documentElement.setAttribute("data-atmosphere", "dawn");
  } else {
    document.documentElement.removeAttribute("data-atmosphere");
  }
}

export function useAtmosphere() {
  const [atmosphere, setAtmosphere] = useState<SakuraAtmosphere>("night");

  const handleAtmosphereToggle = useCallback((next: SakuraAtmosphere) => {
    setAtmosphere(next);
    applyAtmosphereAttr(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in private mode
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dawn") {
        applyAtmosphereAttr("dawn");
        window.requestAnimationFrame(() => setAtmosphere("dawn"));
      } else {
        applyAtmosphereAttr("night");
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  return { atmosphere, handleAtmosphereToggle };
}
