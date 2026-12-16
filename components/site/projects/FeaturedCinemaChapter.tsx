"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowUpRight, Play, X } from "lucide-react";
import { MagneticButton } from "@/components/site/MagneticButton";
import { LiquidShaderImage } from "@/components/site/projects/LiquidShaderImage";
import type { SiteDictionary } from "@/lib/i18n";
import type { WorkItem } from "@/lib/works";

interface FeaturedCinemaChapterProps {
  dict: SiteDictionary;
  work: WorkItem;
  index: number;
  total: number;
}

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Yehor Herasymenko '26 (Awwwards SOTD 7.41 / DEV) inspired Widescreen 16:9 Cinema Frame:
 * - Drops arches and side cards in favor of a commanding near-full-width 16:9 cinema aperture
 * - True WebGL GLSL liquid ripple + RGB chromatic dispersion on mouse glide & scroll velocity
 * - Precision cinema top HUD telemetry (`01 / 02`, calibrated tick ruler, category / year)
 * - Monumental rising serif title & minimal hairline controls composed directly over the frame
 * - Full-theater 16:9 live interactive iframe preview toggle (`原位试玩`) for live 3D works
 */
export function FeaturedCinemaChapter({
  dict,
  work,
  index,
  total,
}: FeaturedCinemaChapterProps) {
  const copy = dict.projects;
  const chapterRef = useRef<HTMLElement>(null);
  const inView = useInView(chapterRef, { once: true, amount: 0.18 });
  const [liveActive, setLiveActive] = useState(false);

  const isWinter = work.theme === "winter";
  const primaryHref = work.url ?? work.repoUrl;
  const cursorLabel = work.url ? "VISIT ↗" : "SOURCE ↗";
  const paddedTotal = String(total).padStart(2, "0");

  // Scroll-scrubbed cinema frame scale & subtle vertical glide
  const { scrollYProgress } = useScroll({
    target: chapterRef,
    offset: ["start end", "end start"],
  });
  const frameScale = useTransform(scrollYProgress, [0, 0.38, 0.72, 1], [0.94, 1, 1, 0.97]);
  const frameY = useTransform(scrollYProgress, [0, 1], [28, -28]);

  return (
    <article ref={chapterRef} className="relative py-8 sm:py-14">
      <motion.div
        style={{ scale: frameScale, y: frameY }}
        className="relative mx-auto w-full will-change-transform"
      >
        {/* Exterior Precision Architectural Corner Crosshairs */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 -left-2.5 h-3.5 w-3.5 border-t border-l border-accent/55"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 -right-2.5 h-3.5 w-3.5 border-t border-r border-accent/55"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2.5 -left-2.5 h-3.5 w-3.5 border-b border-l border-accent/55"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-2.5 -bottom-2.5 h-3.5 w-3.5 border-r border-b border-accent/55"
        />

        {/* WIDESCREEN 16:9 CINEMA APERTURE */}
        <div
          className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[3px] border shadow-[0_44px_120px_-34px_rgba(0,0,0,0.88)] sm:aspect-[16/10] lg:aspect-[16/9]"
          style={{
            borderColor: isWinter
              ? "rgba(248, 214, 152, 0.34)"
              : "var(--accent-border)",
            backgroundColor: "#090b12",
          }}
        >
          <AnimatePresence mode="wait">
            {liveActive && work.url && work.liveEmbeddable ? (
              <motion.div
                key={`${work.id}-live`}
                data-cursor="hide"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="relative h-full w-full"
              >
                <iframe
                  src={work.url}
                  title={work.title}
                  className="h-full w-full border-0"
                  allow="autoplay"
                />
                <button
                  type="button"
                  onClick={() => setLiveActive(false)}
                  className="absolute top-4 left-1/2 z-20 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 border border-white/25 bg-black/65 px-4 py-1.5 text-[11px] font-medium tracking-[0.1em] text-white backdrop-blur-md transition-colors hover:border-amber-200/70 hover:text-amber-200"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{copy.exitLivePreview}</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={`${work.id}-cinema`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="relative h-full w-full"
              >
                {/* Full-Bleed WebGL GLSL Liquid Ripple + RGB Chromatic Dispersion Canvas */}
                <div
                  data-cursor-label={cursorLabel}
                  className="absolute inset-0 h-full w-full"
                >
                  {primaryHref ? (
                    <a
                      href={primaryHref}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={work.title}
                      className="block h-full w-full"
                    >
                      <LiquidShaderImage
                        src={work.previewImage}
                        alt={work.title}
                        tint={work.theme}
                        sizes="(min-width: 1280px) 1220px, 96vw"
                      />
                    </a>
                  ) : (
                    <LiquidShaderImage
                      src={work.previewImage}
                      alt={work.title}
                      tint={work.theme}
                      sizes="(min-width: 1280px) 1220px, 96vw"
                    />
                  )}
                </div>

                {/* Top & Bottom Cinema Contrast Scrims (Keeps over-frame typography 100% razor-sharp in Night & Dawn) */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/72 via-black/28 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/92 via-black/52 to-transparent sm:h-[54%]" />

                {/* TOP CINEMA TELEMETRY BAR (Yehor Herasymenko '26 Calibration Strip) */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 px-5 pt-4 sm:px-8 sm:pt-6">
                  <div className="tabular-mono flex items-center gap-3 text-[10.5px] tracking-[0.22em] text-white/90 uppercase">
                    <span className="font-medium text-white">
                      {work.index} / {paddedTotal}
                    </span>
                    <span className="h-3 w-px bg-white/25" />
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isWinter ? "bg-amber-300" : "bg-pink-300"
                        }`}
                      />
                      <span className="text-white/80">{work.status}</span>
                    </span>
                  </div>

                  {/* Center Precision Tick Marks */}
                  <div
                    aria-hidden="true"
                    className="hidden items-center gap-2 md:flex"
                  >
                    {Array.from({ length: 9 }).map((_, tickIdx) => {
                      const activeTick =
                        tickIdx === Math.round(((index + 0.5) / total) * 8);
                      return (
                        <span
                          key={tickIdx}
                          className={`block w-px transition-all ${
                            activeTick
                              ? "h-3.5 bg-white"
                              : "h-2 bg-white/30"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="tabular-mono text-[10.5px] tracking-[0.2em] text-white/75 uppercase">
                    {copy.filters[work.category]} / {work.year}
                  </div>
                </div>

                {/* LOWER-THIRD MONUMENTAL EDITORIAL COMPOSITION */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 pb-5 sm:px-8 sm:pb-7">
                  {/* Rising Masked Display Title Directly Over Cinema Frame */}
                  <div className="overflow-hidden py-1">
                    <motion.h3
                      initial={{ y: "105%", opacity: 0 }}
                      animate={
                        inView
                          ? { y: "0%", opacity: 1 }
                          : { y: "105%", opacity: 0 }
                      }
                      transition={{
                        duration: 0.85,
                        delay: 0.08,
                        ease: LUXURY_EASE,
                      }}
                      className="font-display text-[clamp(2.1rem,5.2vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.02em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]"
                    >
                      {work.title}
                    </motion.h3>
                  </div>

                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={
                      inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }
                    }
                    transition={{
                      duration: 0.7,
                      delay: 0.16,
                      ease: LUXURY_EASE,
                    }}
                    className="mt-2.5 max-w-[560px] text-xs leading-relaxed text-white/80 sm:text-sm"
                  >
                    {work.desc}
                  </motion.p>

                  {/* Bottom Architectural Spec & Interactive Action Bar */}
                  <div className="mt-5 flex flex-col gap-4 border-t border-white/18 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="tabular-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] tracking-[0.16em] text-white/70">
                      <span className="text-white/90">{work.domain}</span>
                      <span className="text-white/30">·</span>
                      {work.stack.map((tech, i) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-3"
                        >
                          {i > 0 ? (
                            <span className="text-white/30">/</span>
                          ) : null}
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>

                    <div className="pointer-events-auto flex flex-wrap items-center gap-3 sm:gap-4">
                      {work.liveEmbeddable && work.url ? (
                        <button
                          type="button"
                          data-cursor-label="PLAY"
                          onClick={() => setLiveActive(true)}
                          className="inline-flex cursor-pointer items-center gap-1.5 border border-white/30 bg-black/45 px-3.5 py-2 text-[11px] font-medium tracking-[0.08em] text-white backdrop-blur-md transition-all hover:border-amber-200/80 hover:bg-black/70 hover:text-amber-200"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span>{copy.livePreview}</span>
                        </button>
                      ) : null}

                      {work.repoUrl ? (
                        <MagneticButton strength={0.16}>
                          <a
                            href={work.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-medium tracking-[0.08em] transition-colors ${
                              work.url
                                ? "editorial-link text-white/85 hover:text-white"
                                : "bg-white text-[#111218] hover:bg-pink-100"
                            }`}
                          >
                            <span>{copy.viewSource}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </MagneticButton>
                      ) : null}

                      {work.url ? (
                        <MagneticButton strength={0.2}>
                          <a
                            href={work.url}
                            target="_blank"
                            rel="noreferrer"
                            className="group inline-flex items-center gap-1.5 bg-white px-4 py-2 text-[11px] font-medium tracking-[0.08em] text-[#111218] transition-colors hover:bg-pink-100"
                          >
                            <span>{copy.visit}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </a>
                        </MagneticButton>
                      ) : null}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </article>
  );
}
