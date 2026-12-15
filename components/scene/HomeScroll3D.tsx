"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { SakuraStage3D } from "@/components/scene/SakuraStage3D";
import {
  AboutPanel,
  OverviewPanel,
  ProjectsPanel,
  WritingPanel,
} from "@/components/scene/ChapterPanels";
import {
  persistLocaleCookie,
  type Locale,
  type SakuraAtmosphere,
  type SiteDictionary,
} from "@/lib/i18n";
import { SITE } from "@/lib/site";

interface HomeScroll3DProps {
  locale: Locale;
  dict: SiteDictionary;
}

const CHAPTER_COUNT = 4;

function applyAtmosphereAttr(mode: SakuraAtmosphere) {
  if (typeof document === "undefined") return;
  if (mode === "dawn") {
    document.documentElement.setAttribute("data-atmosphere", "dawn");
  } else {
    document.documentElement.removeAttribute("data-atmosphere");
  }
}

export function HomeScroll3D({ locale, dict }: HomeScroll3DProps) {
  const router = useRouter();
  const [atmosphere, setAtmosphere] = useState<SakuraAtmosphere>("night");
  const [activeChapter, setActiveChapter] = useState(0);
  const progressRef = useRef<number>(0);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLElement | null>>([
    null,
    null,
    null,
    null,
  ]);

  const handleAtmosphereToggle = useCallback((next: SakuraAtmosphere) => {
    setAtmosphere(next);
    applyAtmosphereAttr(next);
    try {
      window.localStorage.setItem("dewletter-sakura-mode", next);
    } catch {
      // Ignore storage errors in private mode
    }
  }, []);

  const scrollToChapter = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(CHAPTER_COUNT - 1, index));
    if (clamped === 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = sectionRefs.current[clamped];
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  function handleLocaleSwitch(target: Locale) {
    if (target === locale) return;
    persistLocaleCookie(target);
    router.push(`/${target}`);
  }

  // Sync saved atmosphere preference cleanly on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("dewletter-sakura-mode");
      if (saved === "dawn") {
        applyAtmosphereAttr("dawn");
        window.requestAnimationFrame(() => setAtmosphere("dawn"));
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  // Continuous scroll progress driving 4-Act 3D Sakura Bloom + Progress Hairline
  useEffect(() => {
    function updateFromScroll() {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const continuous = ratio * (CHAPTER_COUNT - 1);
      progressRef.current = continuous;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      const nearest = Math.round(continuous);
      setActiveChapter((prev) => (prev === nearest ? prev : nearest));
    }

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
    };
  }, []);

  const currentChapterMeta = dict.chapters[activeChapter] ?? dict.chapters[0];

  return (
    <div className="relative w-full bg-stage text-fg transition-colors duration-500">
      {/* Ultra-Fine Top Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-line/40"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-accent"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Real-Time Three.js Jade-Velvet 3D Sakura Left-Stage Narrative */}
      <SakuraStage3D progressRef={progressRef} atmosphere={atmosphere} />

      {/* Atmospheric Vignette, Top Header Veil, Mobile Lower Scrim & Fine Silk Grain */}
      <div
        aria-hidden="true"
        className="sakura-vignette pointer-events-none fixed inset-0 z-10"
      />
      <div
        aria-hidden="true"
        className="header-veil pointer-events-none fixed inset-x-0 top-0 z-30 h-28"
      />
      <div
        aria-hidden="true"
        className="mobile-scrim pointer-events-none fixed inset-x-0 bottom-0 z-10 h-[56vh] lg:hidden"
      />
      <div
        aria-hidden="true"
        className="silk-grain pointer-events-none fixed inset-0 z-10"
      />

      {/* CLEAN FIXED TOP BAR WITH NIGHT/DAWN ATMOSPHERE COMPARISON SWITCH */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-8 sm:pt-6">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-2.5 sm:gap-3">
          {/* Left: Five-Petal Sakura Emblem + Name */}
          <button
            type="button"
            onClick={() => scrollToChapter(0)}
            className="pointer-events-auto group flex shrink-0 cursor-pointer items-center gap-2.5 text-left"
          >
            <span className="sakura-pill flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors group-hover:border-accent-border">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="h-4 w-4 text-accent"
              >
                <g transform="translate(12 12)">
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <path
                      key={deg}
                      d="M0 -1.2 C-1.8 -3.6 -2.6 -6.6 -1.2 -8.4 C-0.6 -8.8 -0.2 -8.1 0 -7.3 C0.2 -8.1 0.6 -8.8 1.2 -8.4 C2.6 -6.6 1.8 -3.6 0 -1.2Z"
                      fill="currentColor"
                      fillOpacity="0.9"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  <circle r="1.4" fill="currentColor" />
                </g>
              </svg>
            </span>
            <div className="leading-none">
              <div className="font-display whitespace-nowrap text-sm font-medium tracking-[0.03em] text-fg sm:text-[15px]">
                {SITE.name}
              </div>
              <div className="tabular-mono mt-0.5 whitespace-nowrap text-[9.5px] tracking-[0.14em] text-fg-muted">
                {SITE.domain}
              </div>
            </div>
          </button>

          {/* Center (Desktop): Frosted Chapter Navigation Pill */}
          <nav
            aria-label="Chapters"
            className="sakura-pill pointer-events-auto hidden items-center gap-0.5 rounded-full p-1 lg:inline-flex"
          >
            {dict.chapters.map((chapter, idx) => {
              const active = idx === activeChapter;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => scrollToChapter(idx)}
                  className={`relative flex cursor-pointer items-baseline gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                    active ? "text-fg" : "text-fg-muted hover:text-fg-soft"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="top-chapter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full border border-accent-border bg-accent-soft"
                    />
                  ) : null}
                  <span
                    className={`tabular-mono relative z-10 text-[10px] ${
                      active ? "text-accent" : "text-fg-muted"
                    }`}
                  >
                    {chapter.num}
                  </span>
                  <span className="relative z-10 font-medium">
                    {chapter.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right: Night/Dawn Atmosphere Toggle + Bilingual Switch + GitHub */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Night / Dawn Comparison Switcher */}
            <div
              role="group"
              aria-label="Atmosphere"
              className="sakura-pill inline-flex items-center rounded-full p-0.5 text-[11px]"
            >
              {(["night", "dawn"] as const).map((mode) => {
                const selected = atmosphere === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleAtmosphereToggle(mode)}
                    className={`relative inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 transition-colors ${
                      selected
                        ? "text-cta-fg"
                        : "text-fg-muted hover:text-fg-soft"
                    }`}
                  >
                    {selected ? (
                      <motion.span
                        layoutId="atmosphere-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-full bg-cta"
                      />
                    ) : null}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      {mode === "night" ? (
                        <Moon className="h-3 w-3" strokeWidth={1.7} />
                      ) : (
                        <Sun className="h-3 w-3" strokeWidth={1.7} />
                      )}
                      <span className="hidden sm:inline">
                        {mode === "night"
                          ? dict.topbar.nightLabel
                          : dict.topbar.dawnLabel}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bilingual Toggle */}
            <div
              role="group"
              aria-label="Language"
              className="sakura-pill tabular-mono inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] sm:px-3"
            >
              {(["zh", "en"] as const).map((code, idx) => {
                const active = locale === code;
                return (
                  <span key={code} className="inline-flex items-center gap-1.5">
                    {idx > 0 ? <span className="text-line-strong">/</span> : null}
                    <button
                      type="button"
                      onClick={() => handleLocaleSwitch(code)}
                      className={`cursor-pointer transition-colors ${
                        active ? "text-fg" : "text-fg-muted hover:text-fg-soft"
                      }`}
                    >
                      {code === "zh" ? "中" : "EN"}
                    </button>
                  </span>
                );
              })}
            </div>

            <a
              href={SITE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="sakura-pill group hidden items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs text-fg-soft transition-colors hover:border-accent-border hover:text-fg sm:inline-flex"
            >
              <span>{dict.topbar.github}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
            </a>
          </div>
        </div>
      </header>

      {/* ============================================================
          UNIFIED RIGHT-COLUMN SCROLL NARRATIVE (Left Half = Pure 3D Sakura)
         ============================================================ */}
      <main className="pointer-events-none relative z-20">
        {/* ACT 01: Overview (Awakening) */}
        <section
          ref={(el) => {
            sectionRefs.current[0] = el;
          }}
          className="relative flex min-h-dvh items-end px-5 pt-24 pb-24 sm:px-10 md:pb-16 lg:items-center lg:px-14"
        >
          <div className="mx-auto flex w-full max-w-[1320px] lg:justify-end">
            <div className="w-full lg:w-[49%]">
              <OverviewPanel
                dict={dict}
                onExploreProjects={() => scrollToChapter(1)}
              />
            </div>
          </div>

          {/* Minimalist Vertical Scroll Cue Beacon */}
          <button
            type="button"
            onClick={() => scrollToChapter(1)}
            className="pointer-events-auto group absolute bottom-7 left-1/2 hidden -translate-x-1/2 cursor-pointer flex-col items-center gap-2 lg:flex"
          >
            <span className="tabular-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted transition-colors group-hover:text-accent">
              {dict.overview.scrollCue}
            </span>
            <span className="relative h-9 w-px overflow-hidden bg-line">
              <motion.span
                animate={{ y: ["-100%", "140%"] }}
                transition={{
                  duration: 2.3,
                  repeat: Infinity,
                  ease: [0.45, 0, 0.2, 1],
                }}
                className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-accent to-transparent"
              />
            </span>
          </button>
        </section>

        {/* ACT 02: Projects (Full Bloom) */}
        <section
          ref={(el) => {
            sectionRefs.current[1] = el;
          }}
          className="flex min-h-[86dvh] items-center px-5 py-16 sm:px-10 lg:min-h-[94dvh] lg:px-14 lg:py-20"
        >
          <div className="mx-auto flex w-full max-w-[1320px] lg:justify-end">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.16 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="w-full lg:w-[49%]"
            >
              <ProjectsPanel dict={dict} />
            </motion.div>
          </div>
        </section>

        {/* ACT 03: Writing (Petal Drift / Sakura Fubuki) */}
        <section
          ref={(el) => {
            sectionRefs.current[2] = el;
          }}
          className="flex min-h-[82dvh] items-center px-5 py-16 sm:px-10 lg:min-h-[90dvh] lg:px-14 lg:py-20"
        >
          <div className="mx-auto flex w-full max-w-[1320px] lg:justify-end">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.16 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="w-full lg:w-[49%]"
            >
              <WritingPanel dict={dict} />
            </motion.div>
          </div>
        </section>

        {/* ACT 04: About (Quiet Stillness) */}
        <section
          ref={(el) => {
            sectionRefs.current[3] = el;
          }}
          className="flex min-h-[86dvh] items-center px-5 pt-16 pb-28 sm:px-10 md:pb-20 lg:min-h-[94dvh] lg:px-14"
        >
          <div className="mx-auto flex w-full max-w-[1320px] lg:justify-end">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.16 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="w-full lg:w-[49%]"
            >
              <AboutPanel
                dict={dict}
                onBackToTop={() => scrollToChapter(0)}
              />
            </motion.div>
          </div>
        </section>
      </main>

      {/* Compact Floating Mobile Chapter Pill (< lg) */}
      <nav
        aria-label="Mobile chapter navigation"
        data-hud-interactive
        className="sakura-pill pointer-events-auto fixed bottom-4 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-1 rounded-full p-1 lg:hidden"
      >
        {dict.chapters.map((chapter, idx) => {
          const active = idx === activeChapter;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => scrollToChapter(idx)}
              aria-label={`${chapter.num} ${chapter.label}`}
              className={`relative flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition-colors ${
                active
                  ? "border-accent-border bg-accent-soft text-fg"
                  : "border-transparent text-fg-muted hover:text-fg-soft"
              }`}
            >
              <span
                className={`tabular-mono relative z-10 text-[10px] ${
                  active ? "text-accent" : "text-fg-muted"
                }`}
              >
                {chapter.num}
              </span>
              {active ? (
                <span className="relative z-10 text-[11px] font-medium">
                  {chapter.label}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Bottom-Left Subtle Poetic Stage Note (clears DevTools badge at left-20) */}
      <div
        aria-hidden="true"
        className="tabular-mono pointer-events-none fixed bottom-6 left-20 z-30 hidden items-center gap-2.5 text-[10.5px] tracking-[0.14em] text-fg-muted lg:flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="text-fg-soft">{currentChapterMeta.stageNote}</span>
      </div>

      {/* Right-Edge Minimalist Spatial Progress Rail */}
      <aside
        aria-label="Scroll Progress Rail"
        className="pointer-events-none fixed top-1/2 right-6 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 lg:flex"
      >
        {dict.chapters.map((chapter, idx) => {
          const active = idx === activeChapter;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => scrollToChapter(idx)}
              className="pointer-events-auto group flex cursor-pointer items-center gap-2.5"
            >
              <span className="tabular-mono text-[10px] tracking-[0.12em] text-accent opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                {chapter.num} {chapter.label}
              </span>
              <span
                className={`block h-px transition-all duration-300 ${
                  active
                    ? "w-7 bg-accent"
                    : "w-3 bg-line-strong group-hover:w-5 group-hover:bg-fg-soft"
                }`}
              />
            </button>
          );
        })}
      </aside>
    </div>
  );
}
