"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Play, X } from "lucide-react";
import type { SiteDictionary } from "@/lib/i18n";
import type { ExhibitionPlate } from "@/lib/works";

interface ArtworkInspectorModalProps {
  plate: ExhibitionPlate | null;
  totalPlates: number;
  dict: SiteDictionary;
  initialSandbox?: boolean;
  onClose: () => void;
}

const GALLERY_EASE = [0.22, 1, 0.36, 1] as const;

export function ArtworkInspectorModal({
  plate,
  totalPlates,
  dict,
  initialSandbox = false,
  onClose,
}: ArtworkInspectorModalProps) {
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const shouldLive = Boolean(
        plate && initialSandbox && plate.liveEmbeddable && plate.url
      );
      setSandboxOpen(shouldLive);
      setIframeReady(false);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [initialSandbox, plate]);

  useEffect(() => {
    if (!plate) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, plate]);

  const copy = dict.inspector;

  return (
    <AnimatePresence>
      {plate ? (
        <motion.div
          key={plate.id}
          role="dialog"
          aria-modal="true"
          aria-label={plate.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: GALLERY_EASE }}
          className="fixed inset-0 z-50 overflow-y-auto bg-bg text-ink"
        >
          <div className="mx-auto flex min-h-dvh max-w-[1380px] flex-col justify-between px-[var(--edge)] pt-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:py-9">
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <button
                type="button"
                onClick={onClose}
                className="voice-serif inline-flex min-h-10 cursor-pointer items-center text-[16px] text-dim transition-colors hover:text-ink"
              >
                {copy.backToWall}
              </button>

              <div className="voice-chrome text-dim">
                {plate.index} / {String(totalPlates).padStart(2, "0")}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="group flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-line-strong"
              >
                <X className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
              </button>
            </div>

            {/* Shutabug PDP Asymmetric 2-Column Layout (--gap-columns: 94px on desktop) */}
            <div className="my-auto grid grid-cols-1 items-start gap-7 py-6 sm:gap-10 sm:py-10 lg:grid-cols-[1.32fr_1fr] lg:gap-[94px]">
              {/* Left Column: Full-bleed 0px-radius artwork or Live 3D Sandbox */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05, ease: GALLERY_EASE }}
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-bg-elevated">
                  {sandboxOpen && plate.url && plate.liveEmbeddable ? (
                    <div className="relative h-full w-full bg-black">
                      {!iframeReady ? (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-bg">
                          <span className="voice-chrome text-dim">
                            {copy.loadingSandbox}
                          </span>
                          <div className="h-px w-36 overflow-hidden bg-line">
                            <div className="hairline-sweep-bar h-full w-1/2 bg-ink" />
                          </div>
                        </div>
                      ) : null}

                      <iframe
                        src={plate.url}
                        title={plate.title}
                        onLoad={() => setIframeReady(true)}
                        className="h-full w-full border-0"
                        allow="autoplay; fullscreen; xr-spatial-tracking"
                      />
                    </div>
                  ) : (
                    <Image
                      src={plate.previewImage}
                      alt={plate.title}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <span className="voice-chrome text-dim">
                    {plate.index} / {String(totalPlates).padStart(2, "0")} ·{" "}
                    {plate.domain}
                  </span>

                  {plate.liveEmbeddable && plate.url ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIframeReady(false);
                        setSandboxOpen((prev) => !prev);
                      }}
                      className="voice-chrome inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[2px] border border-line-strong px-3.5 py-1.5 text-ink transition-colors hover:bg-ink hover:text-bg"
                    >
                      <Play className="h-2.5 w-2.5 fill-current" />
                      <span>
                        {sandboxOpen ? copy.exitSandbox : copy.liveSandbox}
                      </span>
                    </button>
                  ) : null}
                </div>
              </motion.div>

              {/* Right Column: Condensed Display Header + Kalice/Newsreader Blurb + 2px Option Chips */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.1, ease: GALLERY_EASE }}
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="voice-chrome text-dim">{plate.meta}</div>

                  <h1 className="voice-display mt-2.5 text-[clamp(2rem,3.8vw,3.15rem)] text-ink">
                    {plate.collectionTitle}
                  </h1>

                  <div className="voice-serif mt-2 text-xl text-ink italic">
                    {plate.title}
                  </div>

                  <p className="voice-serif mt-5 text-[16.5px] leading-[1.6] text-ink-soft">
                    {plate.desc}
                  </p>

                  <div className="mt-7 flex items-baseline gap-4 border-y border-line py-4">
                    <span className="voice-display text-2xl text-ink">
                      {plate.year}
                    </span>
                    <span className="voice-chrome text-dim">
                      {plate.status} · {plate.domain}
                    </span>
                  </div>

                  {/* 2px-Radius 1px-Bordered Option Chips */}
                  <div className="mt-6">
                    <div className="voice-chrome text-dim">
                      {copy.mediumLabel}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {plate.stack.map((tech) => (
                        <span
                          key={tech}
                          className="voice-chrome rounded-[2px] border border-line px-3 py-1.5 text-[10.5px] text-ink"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-3">
                  {plate.url ? (
                    <a
                      href={plate.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="voice-chrome inline-flex items-center gap-2 rounded-[2px] bg-ink px-6 py-3.5 text-bg transition-opacity hover:opacity-85"
                    >
                      <span>{copy.visitSite}</span>
                    </a>
                  ) : null}

                  {plate.repoUrl ? (
                    <a
                      href={plate.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`voice-chrome inline-flex items-center gap-2 rounded-[2px] border border-line-strong px-5 py-3.5 transition-colors ${
                        !plate.url
                          ? "bg-ink text-bg hover:opacity-85"
                          : "text-ink hover:bg-ink hover:text-bg"
                      }`}
                    >
                      <span>{copy.sourceCode}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
