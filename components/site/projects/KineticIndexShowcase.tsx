"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Play, X } from "lucide-react";
import { MagneticButton } from "@/components/site/MagneticButton";
import { LiquidShaderImage } from "@/components/site/projects/LiquidShaderImage";
import type { SiteDictionary } from "@/lib/i18n";
import type { WorkItem, WorkTheme } from "@/lib/works";

export type ArchiveViewMode = "index" | "gallery";

interface KineticIndexShowcaseProps {
  dict: SiteDictionary;
  works: WorkItem[];
  viewMode: ArchiveViewMode;
}

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

function getWorkAccent(theme: WorkTheme) {
  if (theme === "scenery") {
    return {
      dot: "bg-jade",
      text: "text-jade",
      borderVar: "var(--accent-jade-border)",
      playHover: "hover:border-jade-border hover:text-jade",
    };
  }
  if (theme === "winter") {
    return {
      dot: "bg-gold",
      text: "text-gold",
      borderVar: "var(--accent-gold-border)",
      playHover: "hover:border-gold-border hover:text-gold",
    };
  }
  return {
    dot: "bg-accent",
    text: "text-accent",
    borderVar: "var(--accent-border)",
    playHover: "hover:border-accent-border hover:text-accent",
  };
}

export function KineticIndexShowcase({
  dict,
  works,
  viewMode,
}: KineticIndexShowcaseProps) {
  const copy = dict.projects;
  const [selectedId, setSelectedId] = useState<string>(works[0]?.id ?? "");
  const [liveWorkId, setLiveWorkId] = useState<string | null>(null);

  const activeIndex = Math.max(
    0,
    works.findIndex((w) => w.id === selectedId)
  );
  const activeWork = works[activeIndex] ?? works[0];

  if (viewMode === "gallery") {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {works.map((work, idx) => {
          const accent = getWorkAccent(work.theme);
          const isLive =
            liveWorkId === work.id && work.url && work.liveEmbeddable;
          const primaryHref = work.url ?? work.repoUrl;

          return (
            <motion.article
              key={work.id}
              data-no-breeze
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.08,
                ease: LUXURY_EASE,
              }}
              className="atelier-surface-strong flex flex-col overflow-hidden rounded-[24px] p-4 sm:p-5"
            >
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <span className="tabular-mono inline-flex items-center gap-2 text-[10px] tracking-[0.18em] text-fg-muted uppercase">
                  <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                  <span>{work.status}</span>
                </span>
                <span className="font-accent text-lg italic text-gold">
                  {work.index}
                </span>
              </div>

              <div
                className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border"
                style={{
                  borderColor: accent.borderVar,
                  backgroundColor: "var(--bg-plate-matte)",
                }}
              >
                {isLive && work.url ? (
                  <div
                    data-cursor="hide"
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
                      onClick={() => setLiveWorkId(null)}
                      className="absolute top-3 right-3 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-black/75 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md hover:border-amber-200 hover:text-amber-200"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>{copy.exitLivePreview}</span>
                    </button>
                  </div>
                ) : (
                  <div
                    data-cursor-label={work.url ? "VISIT ↗" : "SOURCE ↗"}
                    className="relative h-full w-full"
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
                          sizes="(min-width: 768px) 580px, 94vw"
                        />
                      </a>
                    ) : (
                      <LiquidShaderImage
                        src={work.previewImage}
                        alt={work.title}
                        tint={work.theme}
                        sizes="(min-width: 768px) 580px, 94vw"
                      />
                    )}
                    {work.liveEmbeddable && work.url ? (
                      <button
                        type="button"
                        onClick={() => setLiveWorkId(work.id)}
                        className="absolute right-3 bottom-3 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-black/70 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:border-amber-200 hover:text-amber-200"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>{copy.livePreview}</span>
                      </button>
                    ) : null}
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-1 flex-col justify-between gap-5 px-1">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-medium text-fg sm:text-3xl">
                      {work.title}
                    </h2>
                    <span className="tabular-mono text-[10px] tracking-[0.16em] text-fg-muted">
                      {work.year}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-fg-soft sm:text-sm">
                    {work.desc}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="tabular-mono text-[10.5px] tracking-[0.12em] text-fg-muted">
                    {work.stack.join(" · ")}
                  </span>

                  <div className="flex items-center gap-3">
                    {work.repoUrl ? (
                      <a
                        href={work.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="editorial-link inline-flex items-center gap-1 text-xs font-medium text-fg-soft transition-colors hover:text-fg"
                      >
                        <span>{copy.viewSource}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
                      </a>
                    ) : null}
                    {work.url ? (
                      <a
                        href={work.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-cta px-4 py-1.5 text-xs font-medium text-cta-fg transition-colors hover:bg-cta-hover"
                      >
                        <span>{copy.visit}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
      {/* LEFT (7 cols): Interactive Ledger */}
      <div
        data-no-breeze
        className="atelier-surface-strong overflow-hidden rounded-[24px] lg:col-span-7"
      >
        <div className="divide-y divide-line">
          <AnimatePresence initial={false}>
            {works.map((work) => {
              const isSelected = activeWork?.id === work.id;
              const accent = getWorkAccent(work.theme);
              const primaryHref = work.url ?? work.repoUrl;

              return (
                <motion.div
                  key={work.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: LUXURY_EASE }}
                  onMouseEnter={() => {
                    setSelectedId(work.id);
                    if (liveWorkId && liveWorkId !== work.id) {
                      setLiveWorkId(null);
                    }
                  }}
                  onFocus={() => setSelectedId(work.id)}
                  className="group relative px-5 py-6 transition-colors duration-300 sm:px-7 sm:py-7"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--bg-surface-hover)"
                      : "transparent",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-5 left-0 w-[2.5px] rounded-r-full transition-transform duration-300 ${accent.dot} ${
                      isSelected ? "scale-y-100" : "scale-y-0"
                    }`}
                  />

                  <div className="flex flex-col gap-4">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-line lg:hidden">
                      <Image
                        src={work.previewImage}
                        alt={work.title}
                        fill
                        unoptimized
                        sizes="92vw"
                        className="object-cover object-top"
                      />
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span className="font-accent shrink-0 text-2xl leading-none italic text-gold sm:text-3xl">
                          {work.index}
                        </span>
                        <div>
                          <div className="tabular-mono flex flex-wrap items-center gap-2 text-[10px] tracking-[0.18em] text-fg-muted uppercase">
                            <span className={accent.text}>{work.status}</span>
                            <span>/</span>
                            <span>{copy.filters[work.category]}</span>
                            <span>/</span>
                            <span>{work.year}</span>
                          </div>

                          {primaryHref ? (
                            <a
                              href={primaryHref}
                              target="_blank"
                              rel="noreferrer"
                              className="font-display mt-1.5 inline-block text-2xl font-medium tracking-[-0.015em] text-fg transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent sm:text-3xl"
                            >
                              {work.title}
                            </a>
                          ) : (
                            <span className="font-display mt-1.5 inline-block text-2xl font-medium text-fg sm:text-3xl">
                              {work.title}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-fg-soft sm:pl-10 sm:text-sm">
                      {work.desc}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1 sm:pl-10">
                      <div className="tabular-mono text-[10.5px] tracking-[0.12em] text-fg-muted">
                        {work.stack.join(" · ")}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {work.liveEmbeddable && work.url ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(work.id);
                              setLiveWorkId(
                                liveWorkId === work.id ? null : work.id
                              );
                            }}
                            className={`atelier-pill hidden cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-fg transition-colors lg:inline-flex ${accent.playHover}`}
                          >
                            {liveWorkId === work.id ? (
                              <>
                                <X className="h-3 w-3" />
                                <span>{copy.exitLivePreview}</span>
                              </>
                            ) : (
                              <>
                                <Play className={`h-3 w-3 fill-current ${accent.text}`} />
                                <span>{copy.livePreview}</span>
                              </>
                            )}
                          </button>
                        ) : null}

                        {work.repoUrl ? (
                          <a
                            href={work.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="editorial-link inline-flex items-center gap-1 text-xs font-medium text-fg-soft transition-colors hover:text-fg"
                          >
                            <span>{copy.viewSource}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
                          </a>
                        ) : null}

                        {work.url ? (
                          <MagneticButton strength={0.18}>
                            <a
                              href={work.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-cta px-4 py-1.5 text-xs font-medium text-cta-fg transition-colors hover:bg-cta-hover"
                            >
                              <span>{copy.visit}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          </MagneticButton>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* RIGHT (5 cols, Desktop Sticky): Pinned Preview Stage */}
      {activeWork ? (
        (() => {
          const activeAccent = getWorkAccent(activeWork.theme);
          return (
            <aside
              data-no-breeze
              className="atelier-surface-strong sticky top-28 hidden flex-col overflow-hidden rounded-[24px] p-4 lg:col-span-5 lg:flex"
            >
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <span className="tabular-mono inline-flex items-center gap-2 text-[10px] tracking-[0.18em] text-fg-muted">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${activeAccent.dot}`}
                  />
                  <span>NO.{activeWork.index}</span>
                </span>
                <span className="tabular-mono truncate text-[10px] tracking-[0.12em] text-fg-muted">
                  {activeWork.domain}
                </span>
              </div>

              <div
                className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] border"
                style={{
                  borderColor: activeAccent.borderVar,
                  backgroundColor: "var(--bg-plate-matte)",
                }}
              >
                {liveWorkId === activeWork.id &&
                activeWork.url &&
                activeWork.liveEmbeddable ? (
                  <div
                    data-cursor="hide"
                    className="relative h-full w-full bg-[#060811]"
                  >
                    <iframe
                      src={activeWork.url}
                      title={activeWork.title}
                      className="h-full w-full border-0"
                      allow="autoplay"
                    />
                    <button
                      type="button"
                      onClick={() => setLiveWorkId(null)}
                      className="absolute top-3 right-3 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-black/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md hover:border-amber-200 hover:text-amber-200"
                    >
                      <X className="h-3 w-3" />
                      <span>{copy.exitLivePreview}</span>
                    </button>
                  </div>
                ) : (
                  <motion.div
                    animate={{ y: `${-activeIndex * 100}%` }}
                    transition={{ duration: 0.56, ease: [0.76, 0, 0.24, 1] }}
                    className="h-full w-full will-change-transform"
                  >
                    {works.map((work) => (
                      <div key={work.id} className="relative h-full w-full">
                        <Image
                          src={work.previewImage}
                          alt={work.title}
                          fill
                          unoptimized
                          sizes="480px"
                          className="object-cover object-top"
                        />
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 px-1">
                <div className="min-w-0">
                  <div className="truncate font-display text-lg font-medium text-fg">
                    {activeWork.title}
                  </div>
                  <div className="tabular-mono truncate text-[10.5px] text-fg-muted">
                    {activeWork.domain}
                  </div>
                </div>

                {activeWork.liveEmbeddable && activeWork.url ? (
                  <button
                    type="button"
                    onClick={() =>
                      setLiveWorkId(
                        liveWorkId === activeWork.id ? null : activeWork.id
                      )
                    }
                    className={`atelier-pill inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-medium text-fg transition-colors ${activeAccent.playHover}`}
                  >
                    {liveWorkId === activeWork.id ? (
                      <>
                        <X className="h-3 w-3" />
                        <span>{copy.exitLivePreview}</span>
                      </>
                    ) : (
                      <>
                        <Play
                          className={`h-3 w-3 fill-current ${activeAccent.text}`}
                        />
                        <span>{copy.livePreview}</span>
                      </>
                    )}
                  </button>
                ) : activeWork.repoUrl ? (
                  <a
                    href={activeWork.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="atelier-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-medium text-fg transition-colors hover:border-accent-border hover:text-accent"
                  >
                    <span>{copy.viewSource}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            </aside>
          );
        })()
      ) : null}
    </div>
  );
}
