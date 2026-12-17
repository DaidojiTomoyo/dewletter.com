"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
import { SITE } from "@/lib/site";

const BOOT_SESSION_KEY = "dewletter-gallery-boot";
const PRELOAD_ARTWORKS = [
  "/projects/west-lake.webp",
  "/projects/dongqian.webp",
  "/projects/summer-palace.webp",
  "/projects/zhanqiao.webp",
  "/projects/christmas.webp",
  "/projects/dewletter.webp",
] as const;

const GALLERY_EASE = [0.22, 1, 0.36, 1] as const;

export function BootPreloader() {
  const { markBootReady } = useSiteExperience();
  const [visible, setVisible] = useState(false);
  const [fillRatio, setFillRatio] = useState(0);
  const readySentRef = useRef(false);

  const releaseGallery = useCallback(() => {
    if (readySentRef.current) return;
    readySentRef.current = true;
    try {
      window.sessionStorage.setItem(BOOT_SESSION_KEY, "1");
    } catch {
      // Ignore private browsing errors
    }
    markBootReady();
    setVisible(false);
  }, [markBootReady]);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const params = new URLSearchParams(window.location.search);
    const forceIntro = params.get("intro") === "1";

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(BOOT_SESSION_KEY) === "1";
    } catch {
      seen = false;
    }

    if (reducedMotion || (seen && !forceIntro)) {
      const immediateRaf = window.requestAnimationFrame(() => {
        markBootReady();
      });
      return () => window.cancelAnimationFrame(immediateRaf);
    }

    const mountRaf = window.requestAnimationFrame(() => {
      setVisible(true);
    });

    let settled = 0;
    let texturesReady = false;
    const onDone = () => {
      settled += 1;
      if (settled >= PRELOAD_ARTWORKS.length) {
        texturesReady = true;
      }
    };

    const imgs = PRELOAD_ARTWORKS.map((src) => {
      const img = new window.Image();
      img.onload = onDone;
      img.onerror = onDone;
      img.src = src;
      return img;
    });

    const start = performance.now();
    const minMs = 760;
    const capMs = 1350;
    let tickRaf = 0;
    let closeTimer: number | null = null;
    let closing = false;

    function tick(now: number) {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / minMs);
      const eased = 1 - Math.pow(1 - t, 2.8);
      const canFinish = texturesReady || elapsed >= capMs;
      const ratio = canFinish ? eased : Math.min(0.92, eased * 0.94);

      setFillRatio(ratio);

      if (t >= 1 && canFinish) {
        if (!closing) {
          closing = true;
          setFillRatio(1);
          closeTimer = window.setTimeout(() => {
            releaseGallery();
          }, 120);
        }
        return;
      }
      tickRaf = window.requestAnimationFrame(tick);
    }

    tickRaf = window.requestAnimationFrame(tick);

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        releaseGallery();
      }
    }
    window.addEventListener("keydown", onKey);

    return () => {
      window.cancelAnimationFrame(mountRaf);
      window.cancelAnimationFrame(tickRaf);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      window.removeEventListener("keydown", onKey);
      imgs.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [markBootReady, releaseGallery]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="gallery-boot-veil"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: GALLERY_EASE }}
          onClick={releaseGallery}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-bg px-6 select-none"
        >
          <div className="flex w-full max-w-[280px] flex-col items-center gap-4">
            <div className="voice-serif text-lg tracking-[0.01em] text-ink italic">
              {SITE.name}
            </div>

            {/* 1px Architectural Light Slit */}
            <div className="h-px w-full overflow-hidden bg-line">
              <div
                className="h-full origin-left bg-ink transition-transform duration-75 ease-out"
                style={{ transform: `scaleX(${fillRatio.toFixed(3)})` }}
              />
            </div>

            <div className="voice-chrome flex w-full items-center justify-between text-dim">
              <span>{SITE.domain}</span>
              <span>{Math.round(fillRatio * 100)}%</span>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
