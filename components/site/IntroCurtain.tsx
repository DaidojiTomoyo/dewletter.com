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

/**
 * Awwwards-grade curved silk theater curtain opening animation:
 * - Plays once per browser session (or whenever `?intro=1` is present for replay)
 * - Zero first-paint flash via synchronous `data-intro-pending` script in layout
 * - Warms key photographic sakura WebGL textures while counting `00 -> 100`
 * - Lifts cleanly with a morphing SVG bezier silk edge revealing the awakening cherry tree
 * - Adapts seamlessly to both Night (`夜樱`) & Dawn (`晨樱`) atmospheres
 */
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
      // Ignore storage failures in private browsing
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

    // Lock scroll cleanly while curtain plays
    document.documentElement.style.overflow = "hidden";
    const startFrame = window.requestAnimationFrame(() => {
      setPhase("playing");
    });

    // Warm primary photorealistic sakura textures behind the silk curtain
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
    const minDuration = 1180; // Crisp, musical ~1.2s buildup before 0.9s silk lift
    const hardCap = 1650; // Never stall on slow networks
    let rafId = 0;
    let holdTimer: number | null = null;
    let exitScheduled = false;

    function tick(now: number) {
      const elapsed = now - startTime;
      const timeRatio = Math.min(1, elapsed / minDuration);
      // Editorial ease-out-quart feel: glides swiftly through mid-range, settles crisply at 100
      const eased = 1 - Math.pow(1 - timeRatio, 3.2);
      const canComplete = assetsReady || elapsed >= hardCap;
      const targetPct = canComplete
        ? Math.round(eased * 100)
        : Math.min(94, Math.round(eased * 96));

      setProgress(targetPct);

      if (timeRatio >= 1 && canComplete) {
        if (!exitScheduled) {
          exitScheduled = true;
          setProgress(100);
          // Brief 170ms cinematic breath at 100 before lifting the silk curtain
          holdTimer = window.setTimeout(() => {
            setPhase((prev) => (prev === "playing" ? "exiting" : prev));
          }, 170);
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

  // Unlock scroll as soon as the silk curtain starts lifting so the user can immediately interact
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
      {/* Zero-Flash First-Paint Guard (Outside AnimatePresence so it never triggers onExitComplete!) */}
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
          key="sakura-intro-curtain"
          role="dialog"
          aria-modal="true"
          aria-label="Opening intro"
          onClick={triggerExit}
          initial={{ y: "0%" }}
          animate={{ y: "0%" }}
          exit={{
            y: "-100%",
            transition: { duration: 0.92, ease: SILK_EASE },
          }}
          className="fixed inset-0 z-[100] cursor-pointer select-none"
        >
          {/* Main Velvet/Silk Curtain Surface (Adapts cleanly to Night & Dawn) */}
          <div
            className="relative flex h-full w-full flex-col justify-between overflow-hidden px-6 py-7 sm:px-12 sm:py-9 lg:px-16 lg:py-11"
            style={{ backgroundColor: "var(--bg-stage)" }}
          >
            {/* Subtle Ambient Sakura Moonlight Glow + Silk Grain */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(62% 54% at 50% 48%, var(--accent-soft) 0%, transparent 72%)",
              }}
            />
            <div
              aria-hidden="true"
              className="silk-grain pointer-events-none absolute inset-0"
            />

            {/* TOP CORNERS: Architectural Telemetry */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -14,
                transition: { duration: 0.28, ease: TEXT_EASE },
              }}
              transition={{ duration: 0.55, ease: TEXT_EASE }}
              className="relative z-10 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 14,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="inline-flex text-accent"
                >
                  <SakuraMark className="h-4 w-4" />
                </motion.span>
                <span className="tabular-mono text-[10.5px] tracking-[0.24em] text-fg-soft uppercase">
                  {SITE.domain}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="hidden items-center gap-2 sm:flex"
              >
                {Array.from({ length: 7 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`block w-px transition-all duration-300 ${
                      idx / 6 <= progress / 100
                        ? "h-3 bg-accent"
                        : "h-1.5 bg-line-strong"
                    }`}
                  />
                ))}
              </div>

              <span
                suppressHydrationWarning
                className="tabular-mono text-[10.5px] tracking-[0.22em] text-fg-muted uppercase"
              >
                {currentYear}
              </span>
            </motion.div>

            {/* CENTER STAGE: Masked Rising Signature + Luminous Sakura Light Axis */}
            <motion.div
              exit={{
                opacity: 0,
                y: -34,
                transition: { duration: 0.34, ease: TEXT_EASE },
              }}
              className="relative z-10 mx-auto flex w-full max-w-[760px] flex-col items-center text-center"
            >
              {/* Masked Split-Line Display Name */}
              <div className="overflow-hidden py-1.5">
                <motion.div
                  initial={{ y: "108%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.78, delay: 0.06, ease: TEXT_EASE }}
                  className="font-display sakura-title whitespace-nowrap text-[clamp(2.25rem,6vw,5.25rem)] leading-[1.02] font-medium tracking-[-0.025em]"
                >
                  {SITE.name}
                </motion.div>
              </div>

              {/* Expanding Luminous Sakura Horizontal Axis */}
              <div className="relative mt-6 h-px w-full max-w-[520px] overflow-hidden bg-line/70">
                <motion.div
                  className="h-full origin-center bg-gradient-to-r from-transparent via-accent to-transparent"
                  style={{
                    transform: `scaleX(${Math.max(0.06, progress / 100)})`,
                  }}
                />
              </div>

              {/* Whisper-Clean Editorial Spec Subtitle */}
              <div className="mt-4 overflow-hidden">
                <motion.div
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.18, ease: TEXT_EASE }}
                  className="tabular-mono flex items-center gap-3 text-[10px] tracking-[0.28em] text-fg-muted uppercase sm:text-[11px]"
                >
                  <span>{SITE.domain}</span>
                  <span className="text-accent/60">/</span>
                  <span>WEBGL</span>
                  <span className="text-accent/60">/</span>
                  <span suppressHydrationWarning>{currentYear}</span>
                </motion.div>
              </div>
            </motion.div>

            {/* BOTTOM CORNERS: Subtle Skip Hint + Oversized Tabular Progress Counter */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -18,
                transition: { duration: 0.26, ease: TEXT_EASE },
              }}
              transition={{ duration: 0.55, delay: 0.1, ease: TEXT_EASE }}
              className="relative z-10 flex items-end justify-between gap-4"
            >
              <span className="tabular-mono text-[10px] tracking-[0.22em] text-fg-muted/75 uppercase">
                CLICK / ESC
              </span>

              <div className="tabular-mono flex items-baseline gap-1 leading-none">
                <span className="font-display text-5xl font-normal tracking-[-0.03em] text-fg sm:text-7xl">
                  {paddedProgress}
                </span>
                <span className="text-xs tracking-[0.12em] text-accent sm:text-sm">
                  %
                </span>
              </div>
            </motion.div>
          </div>

          {/* SIGNATURE CURVED SILK BOTTOM EDGE (Morphs gently like lifted silk fabric!) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-[calc(100%-1px)] left-0 h-[11vh] w-full sm:h-[14vh]"
            style={{ fill: "var(--bg-stage)" }}
          >
            <motion.path
              initial={{ d: "M0,0 L1440,0 L1440,0 Q720,0 0,0 Z" }}
              animate={{ d: "M0,0 L1440,0 L1440,0 Q720,0 0,0 Z" }}
              exit={{
                d: [
                  "M0,0 L1440,0 L1440,0 Q720,160 0,0 Z",
                  "M0,0 L1440,0 L1440,0 Q720,150 0,0 Z",
                  "M0,0 L1440,0 L1440,0 Q720,0 0,0 Z",
                ],
                transition: { duration: 0.92, ease: SILK_EASE },
              }}
            />
            <motion.path
              fill="none"
              stroke="var(--accent-border)"
              strokeWidth="1.5"
              initial={{ d: "M0,0 Q720,0 1440,0", opacity: 0 }}
              animate={{ d: "M0,0 Q720,0 1440,0", opacity: 0 }}
              exit={{
                d: [
                  "M0,0 Q720,160 1440,0",
                  "M0,0 Q720,150 1440,0",
                  "M0,0 Q720,0 1440,0",
                ],
                opacity: [0.9, 0.75, 0],
                transition: { duration: 0.92, ease: SILK_EASE },
              }}
            />
          </svg>
        </motion.div>
      ) : null}
    </AnimatePresence>
    </>
  );
}
