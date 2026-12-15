"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { SculptureStage3D } from "@/components/scene/SculptureStage3D";
import {
  AboutPanel,
  OverviewPanel,
  ProjectsPanel,
  WritingPanel,
} from "@/components/scene/ChapterPanels";
import {
  persistLocaleCookie,
  type Locale,
  type SiteDictionary,
} from "@/lib/i18n";
import { SITE } from "@/lib/site";

interface HomeScroll3DProps {
  locale: Locale;
  dict: SiteDictionary;
}

const CHAPTER_COUNT = 4;

export function HomeScroll3D({ locale, dict }: HomeScroll3DProps) {
  const router = useRouter();
  const [activeChapter, setActiveChapter] = useState(0);
  const progressRef = useRef<number>(0);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLElement | null>>([
    null,
    null,
    null,
    null,
  ]);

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

  // Continuous real-time scroll progress driving 3D camera + top hairline bar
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
    <div className="relative min-h-[420dvh] w-full bg-void text-fg">
      {/* Ultra-fine Top Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[1.5px] bg-white/[0.04]"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-gradient-to-r from-chrome/40 via-chrome to-white"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Real-time Three.js Silky Liquid Chrome & Refractive Glass 3D Stage */}
      <SculptureStage3D progressRef={progressRef} />

      {/* Cinema Vignette, Mobile Contrast Scrim & Subtle Grain */}
      <div
        aria-hidden="true"
        className="cinema-vignette pointer-events-none fixed inset-0 z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-[56vh] bg-gradient-to-t from-void/95 via-void/60 to-transparent lg:hidden"
      />
      <div
        aria-hidden="true"
        className="cinema-grain pointer-events-none fixed inset-0 z-10"
      />

      {/* CLEAN FIXED TOP NAVIGATION BAR */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-8 sm:pt-6">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3">
          {/* Left: Brand Monogram + Name */}
          <button
            type="button"
            onClick={() => scrollToChapter(0)}
            className="pointer-events-auto group flex shrink-0 cursor-pointer items-center gap-2.5 text-left"
          >
            <span className="glass-pill flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors group-hover:border-chrome/50">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="h-3.5 w-3.5 text-chrome"
              >
                <polygon
                  points="12,3 20,12 12,21 4,12"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <polygon
                  points="12,7.5 16,12 12,16.5 8,12"
                  fill="currentColor"
                  opacity="0.88"
                />
              </svg>
            </span>
            <div className="leading-none">
              <div className="font-display whitespace-nowrap text-xs font-semibold tracking-[0.06em] text-fg sm:text-[13px]">
                {SITE.name}
              </div>
              <div className="tabular-mono mt-1 whitespace-nowrap text-[9.5px] tracking-[0.14em] text-fg-muted">
                {SITE.domain}
              </div>
            </div>
          </button>

          {/* Center (Desktop): Sleek Frosted Chapter Pill Navigation */}
          <nav
            aria-label="Chapters"
            className="glass-pill pointer-events-auto hidden items-center gap-0.5 rounded-full p-1 md:inline-flex"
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
                      className="absolute inset-0 rounded-full border border-line-strong bg-white/[0.09]"
                    />
                  ) : null}
                  <span
                    className={`tabular-mono relative z-10 text-[10px] ${
                      active ? "text-chrome" : "text-fg-muted"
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

          {/* Right: Bilingual Switch + GitHub */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <div
              role="group"
              aria-label="Language"
              className="glass-pill tabular-mono inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px]"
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
              className="glass-pill group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-fg-soft transition-colors hover:border-line-strong hover:text-fg sm:px-3.5"
            >
              <span>{dict.topbar.github}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-chrome" />
            </a>
          </div>
        </div>
      </header>

      {/* ============================================================
          SCROLL-DRIVEN 3D NARRATIVE CHAPTERS
         ============================================================ */}
      <main className="pointer-events-none relative z-20">
        {/* CHAPTER 01: Overview (Left Hero, Sculpture on Right) */}
        <section
          ref={(el) => {
            sectionRefs.current[0] = el;
          }}
          className="relative flex min-h-dvh items-end px-5 pt-24 pb-16 sm:px-10 lg:items-center lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1320px]">
            <OverviewPanel
              dict={dict}
              onExploreProjects={() => scrollToChapter(1)}
            />
          </div>

          {/* Minimalist Vertical Scroll Cue Beacon (Desktop Bottom Center) */}
          <button
            type="button"
            onClick={() => scrollToChapter(1)}
            className="pointer-events-auto group absolute bottom-7 left-1/2 hidden -translate-x-1/2 cursor-pointer flex-col items-center gap-2 lg:flex"
          >
            <span className="tabular-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted transition-colors group-hover:text-chrome">
              {dict.overview.scrollCue}
            </span>
            <span className="relative h-9 w-px overflow-hidden bg-line">
              <motion.span
                animate={{ y: ["-100%", "140%"] }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: [0.45, 0, 0.2, 1],
                }}
                className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-chrome to-transparent"
              />
            </span>
          </button>
        </section>

        {/* CHAPTER 02: Projects (Right Plane, Sculpture Orbits to Left) */}
        <section
          ref={(el) => {
            sectionRefs.current[1] = el;
          }}
          className="flex min-h-[108dvh] items-center px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto flex w-full max-w-[1320px] justify-end">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md"
            >
              <ProjectsPanel dict={dict} />
            </motion.div>
          </div>
        </section>

        {/* CHAPTER 03: Writing (Left Plane, Elevated Right Vista) */}
        <section
          ref={(el) => {
            sectionRefs.current[2] = el;
          }}
          className="flex min-h-[108dvh] items-center px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto flex w-full max-w-[1320px] justify-start">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-sm"
            >
              <WritingPanel dict={dict} />
            </motion.div>
          </div>
        </section>

        {/* CHAPTER 04: About & Links (Lower-Center, Crowned by Sculpture Above!) */}
        <section
          ref={(el) => {
            sectionRefs.current[3] = el;
          }}
          className="flex min-h-dvh items-end justify-center px-5 pt-48 pb-12 sm:px-10 sm:pb-16 lg:px-14"
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg"
          >
            <AboutPanel
              dict={dict}
              onBackToTop={() => scrollToChapter(0)}
            />
          </motion.div>
        </section>
      </main>

      {/* Bottom-Left Subtle Telemetry Stamp (Desktop) */}
      <div
        aria-hidden="true"
        className="tabular-mono pointer-events-none fixed bottom-6 left-8 z-30 hidden items-center gap-2.5 text-[10px] tracking-[0.16em] text-fg-muted lg:flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-chrome/75" />
        <span className="text-chrome/90">{currentChapterMeta.cameraTag}</span>
      </div>

      {/* Right-Edge Spatial Scroll Rail (Desktop) */}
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
              <span className="tabular-mono text-[10px] tracking-[0.12em] text-chrome opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                {chapter.num} {chapter.label}
              </span>
              <span
                className={`block h-px transition-all duration-300 ${
                  active
                    ? "w-7 bg-chrome"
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
