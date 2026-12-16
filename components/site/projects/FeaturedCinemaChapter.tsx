"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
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

export function FeaturedCinemaChapter({
  dict,
  work,
  index,
  total,
}: FeaturedCinemaChapterProps) {
  const copy = dict.projects;
  const articleRef = useRef<HTMLElement>(null);
  const inView = useInView(articleRef, { once: true, amount: 0.16 });
  const [liveActive, setLiveActive] = useState(false);

  const themeStyles =
    work.theme === "scenery"
      ? {
          borderVar: "var(--accent-jade-border)",
          dot: "bg-jade",
          badge: "border-jade-border bg-jade-soft text-jade",
          playHover: "hover:border-jade-border hover:text-jade",
          playIcon: "text-jade",
          iframeHover: "hover:border-emerald-200 hover:text-emerald-200",
        }
      : work.theme === "winter"
        ? {
            borderVar: "var(--accent-gold-border)",
            dot: "bg-gold",
            badge: "border-gold-border bg-gold-soft text-gold",
            playHover: "hover:border-gold-border hover:text-gold",
            playIcon: "text-gold",
            iframeHover: "hover:border-amber-200 hover:text-amber-200",
          }
        : {
            borderVar: "var(--accent-border)",
            dot: "bg-accent",
            badge: "border-accent-border bg-accent-soft text-accent",
            playHover: "hover:border-accent-border hover:text-accent",
            playIcon: "text-accent",
            iframeHover: "hover:border-pink-200 hover:text-pink-200",
          };
  const reverseOnDesktop = index % 2 === 1;
  const primaryHref = work.url ?? work.repoUrl;
  const cursorLabel = work.url ? "VISIT ↗" : "SOURCE ↗";
  const paddedTotal = String(total).padStart(2, "0");

  return (
    <motion.article
      ref={articleRef}
      data-no-breeze
      initial={{ opacity: 0, y: 26 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
      transition={{ duration: 0.8, ease: LUXURY_EASE }}
      className="atelier-surface-strong group/plate relative overflow-hidden rounded-[26px] p-4 sm:p-6 lg:p-8"
    >
      {/* Subtle Top Theme Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${themeStyles.borderVar}, transparent)`,
        }}
      />

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-9">
        {/* ARTWORK STAGE (7 cols) */}
        <div
          className={`flex flex-col lg:col-span-7 ${
            reverseOnDesktop ? "lg:order-2" : "lg:order-1"
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            <div className="tabular-mono flex shrink-0 items-center gap-2 whitespace-nowrap text-[10px] tracking-[0.18em] text-fg-muted">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${themeStyles.dot}`}
              />
              <span>
                {work.index} / {paddedTotal}
              </span>
            </div>

            <span className="tabular-mono min-w-0 truncate text-right text-[10px] tracking-[0.14em] text-fg-muted">
              {work.domain}
            </span>
          </div>

          <div
            className="relative aspect-[16/10] w-full flex-1 overflow-hidden rounded-[16px] border"
            style={{
              borderColor: themeStyles.borderVar,
              backgroundColor: "var(--bg-plate-matte)",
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
                  className="relative h-full w-full bg-[#060811]"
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
                    className={`absolute top-3 right-3 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-black/75 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] text-white backdrop-blur-md transition-colors ${themeStyles.iframeHover}`}
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>{copy.exitLivePreview}</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key={`${work.id}-plate`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="relative h-full w-full"
                >
                  <div
                    data-cursor-label={cursorLabel}
                    className="h-full w-full"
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
                          sizes="(min-width: 1280px) 680px, 94vw"
                        />
                      </a>
                    ) : (
                      <LiquidShaderImage
                        src={work.previewImage}
                        alt={work.title}
                        tint={work.theme}
                        sizes="(min-width: 1280px) 680px, 94vw"
                      />
                    )}
                  </div>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10"
                  />

                  {work.liveEmbeddable && work.url ? (
                    <button
                      type="button"
                      data-cursor-label="PLAY"
                      onClick={() => setLiveActive(true)}
                      className={`group/play absolute right-3.5 bottom-3.5 z-10 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-black/68 px-3.5 py-2 text-[11px] font-medium tracking-[0.08em] text-white backdrop-blur-md transition-all duration-300 hover:bg-black/85 ${themeStyles.iframeHover}`}
                    >
                      <Play className="h-3 w-3 fill-current transition-transform duration-300 group-hover/play:scale-110" />
                      <span>{copy.livePreview}</span>
                    </button>
                  ) : null}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* WORK INFO PANEL (5 cols) */}
        <div
          className={`flex flex-col justify-between gap-6 py-1 lg:col-span-5 ${
            reverseOnDesktop ? "lg:order-1 lg:pr-2" : "lg:order-2 lg:pl-2"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-accent text-4xl leading-none italic text-gold sm:text-5xl">
                {work.index}
              </span>
              <span
                className={`tabular-mono inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium tracking-[0.18em] uppercase ${themeStyles.badge}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${themeStyles.dot}`}
                />
                {work.status} · {work.year}
              </span>
            </div>

            <h3 className="font-display sakura-title mt-5 text-3xl leading-[1.12] font-medium tracking-[-0.02em] sm:text-4xl">
              {work.title}
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-fg-soft">
              {work.desc}
            </p>

            <dl className="mt-6 divide-y divide-line border-y border-line text-xs">
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="tabular-mono text-[10px] tracking-[0.18em] text-fg-muted uppercase">
                  {copy.categoryLabel}
                </dt>
                <dd className="font-medium text-fg">
                  {copy.filters[work.category]}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="tabular-mono text-[10px] tracking-[0.18em] text-fg-muted uppercase">
                  {copy.stackLabel}
                </dt>
                <dd className="tabular-mono text-right text-[11px] text-fg-soft">
                  {work.stack.join(" · ")}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {work.url ? (
              <MagneticButton strength={0.18}>
                <a
                  href={work.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group/vis inline-flex items-center gap-2 rounded-full bg-cta px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-cta-fg transition-colors hover:bg-cta-hover"
                >
                  <span>{copy.visit}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/vis:translate-x-0.5 group-hover/vis:-translate-y-0.5" />
                </a>
              </MagneticButton>
            ) : work.repoUrl ? (
              <MagneticButton strength={0.18}>
                <a
                  href={work.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group/vis inline-flex items-center gap-2 rounded-full bg-cta px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-cta-fg transition-colors hover:bg-cta-hover"
                >
                  <span>{copy.viewSource}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/vis:translate-x-0.5 group-hover/vis:-translate-y-0.5" />
                </a>
              </MagneticButton>
            ) : null}

            {work.liveEmbeddable && work.url ? (
              <button
                type="button"
                onClick={() => setLiveActive((prev) => !prev)}
                className={`atelier-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium tracking-[0.06em] text-fg transition-colors ${themeStyles.playHover}`}
              >
                {liveActive ? (
                  <>
                    <X className="h-3.5 w-3.5" />
                    <span>{copy.exitLivePreview}</span>
                  </>
                ) : (
                  <>
                    <Play className={`h-3 w-3 fill-current ${themeStyles.playIcon}`} />
                    <span>{copy.livePreview}</span>
                  </>
                )}
              </button>
            ) : null}

            {work.url && work.repoUrl ? (
              <a
                href={work.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="editorial-link group/src ml-1 inline-flex items-center gap-1 text-xs font-medium tracking-[0.06em] text-fg-soft transition-colors hover:text-fg"
              >
                <span>{copy.viewSource}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover/src:translate-x-0.5 group-hover/src:-translate-y-0.5" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
