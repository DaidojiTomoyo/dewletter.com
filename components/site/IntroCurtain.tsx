"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SakuraMark } from "@/components/site/SakuraMark";
import { getCurrentYear, SITE } from "@/lib/site";

const SESSION_KEY = "dewletter-intro-seen";
const PRELOAD_ASSETS = [
  "/sakura/tree-early.webp",
  "/sakura/tree-full.webp",
  "/sakura/overhang.webp",
  "/sakura/petal.webp",
] as const;

const SILK_EASE = [0.76, 0, 0.24, 1] as const;
const TEXT_EASE = [0.16, 1, 0.3, 1] as const;

type Phase = "idle" | "playing" | "exiting" | "done";

export function IntroCurtain() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const finishedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    document.documentElement.removeAttribute("data-intro-pending");
    document.documentElement.style.overflow = "";
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setPhase("done");
  }, []);

  const triggerExit = useCallback(() => {
    setPhase((prev) => (prev === "playing" ? "exiting" : prev));
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const params = new URLSearchParams(window.location.search);
    const forceReplay = params.get("intro") === "1";

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (reducedMotion || (alreadySeen && !forceReplay)) {
      document.documentElement.removeAttribute("data-intro-pending");
      return;
    }

    document.documentElement.style.overflow = "hidden";
    const startFrame = window.requestAnimationFrame(() => {
      setPhase("playing");
    });

    let assetsLoaded = 0;
    let assetsReady = false;
    const checkAssets = () => {
      assetsLoaded += 1;
      if (assetsLoaded >= PRELOAD_ASSETS.length) {
        assetsReady = true;
      }
    };
    const preloaders = PRELOAD_ASSETS.map((src) => {
      const img = new window.Image();
      img.onload = checkAssets;
      img.onerror = checkAssets;
      img.src = src;
      return img;
    });

    const startTime = performance.now();
    const minDuration = 900;
    const hardCap = 1450;
    let rafId = 0;
    let holdTimer: number | null = null;
    let exitScheduled = false;

    function tick(now: number) {
      const elapsed = now - startTime;
      const timeRatio = Math.min(1, elapsed / minDuration);
      const eased = 1 - Math.pow(1 - timeRatio, 3.1);
      const canComplete = assetsReady || elapsed >= hardCap;
      const targetPct = canComplete
        ? Math.round(eased * 100)
        : Math.min(94, Math.round(eased * 96));

      setProgress(targetPct);

      if (timeRatio >= 1 && canComplete) {
        if (!exitScheduled) {
          exitScheduled = true;
          setProgress(100);
          holdTimer = window.setTimeout(() => {
            setPhase((prev) => (prev === "playing" ? "exiting" : prev));
          }, 140);
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    }

    rafId = window.requestAnimationFrame(tick);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        setProgress(100);
        setPhase((prev) => (prev === "playing" ? "exiting" : prev));
      }
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(startFrame);
      window.cancelAnimationFrame(rafId);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      window.removeEventListener("keydown", handleKeyDown);
      preloaders.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      document.documentElement.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (phase === "exiting") {
      document.documentElement.removeAttribute("data-intro-pending");
      document.documentElement.style.overflow = "";
    }
  }, [phase]);

  if (phase === "done") return null;

  const isVisible = phase === "playing";
  const paddedProgress = String(progress).padStart(2, "0");
  const currentYear = getCurrentYear();

  return (
    <>
      {phase === "idle" ? (
        <div
          aria-hidden="true"
          className="intro-veil-guard pointer-events-none fixed inset-0 z-[99] opacity-0"
          style={{ backgroundColor: "var(--bg-stage)" }}
        />
      ) : null}

      <AnimatePresence onExitComplete={finishIntro}>
        {isVisible ? (
          <motion.div
            key="dewletter-intro-curtain"
            role="dialog"
            aria-modal="true"
            aria-label="Opening intro"
            onClick={triggerExit}
            initial={{ y: "0%" }}
            animate={{ y: "0%" }}
            exit={{
              y: "-100%",
              transition: { duration: 0.8, ease: SILK_EASE },
            }}
            className="fixed inset-0 z-[100] cursor-pointer select-none"
          >
            <div
              className="relative flex h-full w-full flex-col justify-between overflow-hidden px-6 py-7 sm:px-12 sm:py-10 lg:px-16"
              style={{ backgroundColor: "var(--bg-stage)" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(54% 48% at 45% 46%, var(--accent-soft) 0%, transparent 70%), radial-gradient(40% 38% at 62% 54%, var(--accent-gold-soft) 0%, transparent 72%)",
                }}
              />
              <div
                aria-hidden="true"
                className="silk-grain pointer-events-none absolute inset-0"
              />

              {/* Top */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  y: -14,
                  transition: { duration: 0.25, ease: TEXT_EASE },
                }}
                transition={{ duration: 0.5, ease: TEXT_EASE }}
                className="relative z-10 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 16,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="inline-flex text-accent"
                  >
                    <SakuraMark className="h-4 w-4" />
                  </motion.span>
                  <span className="tabular-mono text-[10.5px] tracking-[0.26em] text-fg-soft uppercase">
                    {SITE.domain}
                  </span>
                </div>

                <span
                  suppressHydrationWarning
                  className="tabular-mono text-[10.5px] tracking-[0.22em] text-fg-muted"
                >
                  {currentYear}
                </span>
              </motion.div>

              {/* Center Signature */}
              <motion.div
                exit={{
                  opacity: 0,
                  y: -30,
                  transition: { duration: 0.3, ease: TEXT_EASE },
                }}
                className="relative z-10 mx-auto flex w-full max-w-[740px] flex-col items-center text-center"
              >
                <div className="overflow-hidden py-1.5">
                  <motion.div
                    initial={{ y: "106%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.72,
                      delay: 0.05,
                      ease: TEXT_EASE,
                    }}
                    className="font-display sakura-title whitespace-nowrap text-[clamp(2.2rem,5.8vw,5rem)] leading-[1.02] font-medium tracking-[-0.025em]"
                  >
                    {SITE.name}
                  </motion.div>
                </div>

                <div className="relative mt-6 h-px w-full max-w-[440px] overflow-hidden bg-line">
                  <motion.div
                    className="h-full origin-center bg-gradient-to-r from-transparent via-accent to-gold"
                    style={{
                      transform: `scaleX(${Math.max(0.05, progress / 100)})`,
                    }}
                  />
                </div>
              </motion.div>

              {/* Bottom */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  y: -16,
                  transition: { duration: 0.24, ease: TEXT_EASE },
                }}
                transition={{ duration: 0.5, delay: 0.08, ease: TEXT_EASE }}
                className="relative z-10 flex items-end justify-between gap-4"
              >
                <span className="tabular-mono text-[10px] tracking-[0.22em] text-fg-muted uppercase">
                  {SITE.domain}
                </span>

                <div className="tabular-mono flex items-baseline gap-1 leading-none">
                  <span className="font-accent text-5xl italic tracking-[-0.02em] text-fg sm:text-6xl">
                    {paddedProgress}
                  </span>
                  <span className="text-xs tracking-[0.14em] text-gold">%</span>
                </div>
              </motion.div>
            </div>

            {/* Curved Silk Bottom Hem */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 160"
              preserveAspectRatio="none"
              className="pointer-events-none absolute top-[calc(100%-1px)] left-0 h-[10vh] w-full sm:h-[13vh]"
              style={{ fill: "var(--bg-stage)" }}
            >
              <motion.path
                initial={{ d: "M0,0 L1440,0 L1440,0 Q720,0 0,0 Z" }}
                animate={{ d: "M0,0 L1440,0 L1440,0 Q720,0 0,0 Z" }}
                exit={{
                  d: [
                    "M0,0 L1440,0 L1440,0 Q720,160 0,0 Z",
                    "M0,0 L1440,0 L1440,0 Q720,145 0,0 Z",
                    "M0,0 L1440,0 L1440,0 Q720,0 0,0 Z",
                  ],
                  transition: { duration: 0.8, ease: SILK_EASE },
                }}
              />
              <motion.path
                fill="none"
                stroke="var(--accent-gold-border)"
                strokeWidth="1.5"
                initial={{ d: "M0,0 Q720,0 1440,0", opacity: 0 }}
                animate={{ d: "M0,0 Q720,0 1440,0", opacity: 0 }}
                exit={{
                  d: [
                    "M0,0 Q720,160 1440,0",
                    "M0,0 Q720,145 1440,0",
                    "M0,0 Q720,0 1440,0",
                  ],
                  opacity: [0.9, 0.72, 0],
                  transition: { duration: 0.8, ease: SILK_EASE },
                }}
              />
            </svg>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
