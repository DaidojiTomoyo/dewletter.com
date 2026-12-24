"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
import type { SiteDictionary } from "@/lib/i18n";

interface CuratorNoteCardProps {
  dict: SiteDictionary;
  ready: boolean;
  onSwitchToList: () => void;
}

const NOTE_DISMISSED_KEY = "dewletter-note-folded";

/**
 * Editorial gallery postcard in the bottom-left corner:
 * - Settles down with spring overshoot & slight organic paper tilt
 * - Folds shut across 3 hinged 3D paper panels when dismissed
 */
export function CuratorNoteCard({
  dict,
  ready,
  onSwitchToList,
}: CuratorNoteCardProps) {
  const { openWechat } = useSiteExperience();
  const [mounted, setMounted] = useState(false);
  const [folding, setFolding] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(NOTE_DISMISSED_KEY) === "1";
    } catch {
      dismissed = false;
    }
    if (dismissed) return;

    const timer = window.setTimeout(() => {
      setMounted(true);
    }, 440);
    return () => window.clearTimeout(timer);
  }, [ready]);

  function handleFoldClose() {
    if (folding) return;
    setFolding(true);
    try {
      window.sessionStorage.setItem(NOTE_DISMISSED_KEY, "1");
    } catch {
      // Ignore
    }
    window.setTimeout(() => {
      setGone(true);
    }, 520);
  }

  if (!mounted || gone) return null;

  const copy = dict.gallery;

  return (
    <div className="paper-fold-stage fixed bottom-5 left-[var(--edge)] z-30 hidden w-[304px] lg:block">
      <motion.aside
        aria-label={copy.noteTitle}
        initial={{ opacity: 0, x: -6, y: 26, rotate: -3.2 }}
        animate={
          folding
            ? {
                opacity: 0,
                y: 18,
                rotateX: 74,
                scaleY: 0.32,
                rotate: -1.5,
              }
            : {
                opacity: 1,
                x: 0,
                y: 0,
                rotateX: 0,
                scaleY: 1,
                rotate: -0.75,
              }
        }
        transition={
          folding
            ? { duration: 0.48, ease: [0.32, 0, 0.67, 0] }
            : {
                type: "spring",
                stiffness: 260,
                damping: 19,
                mass: 0.75,
              }
        }
        style={{
          transformOrigin: "bottom center",
          backgroundColor: "var(--note-bg)",
          color: "var(--note-ink)",
        }}
        className="relative rounded-[2px] border border-line-strong p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
      >
        {/* Subtle horizontal paper crease lines that emphasize the tri-fold */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-line opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-line opacity-45"
        />

        <div className="flex items-start justify-between gap-3">
          <span className="voice-chrome text-[10px] text-dim">
            {copy.noteKicker}
          </span>
          <button
            type="button"
            onClick={handleFoldClose}
            aria-label={copy.closeNoteAria}
            className="group -mt-1 -mr-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-dim transition-colors hover:text-ink"
          >
            <X className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
          </button>
        </div>

        <h2 className="voice-serif mt-2 text-lg leading-snug font-medium">
          {copy.noteTitle}
        </h2>

        <p className="voice-serif mt-1.5 text-[14px] leading-relaxed text-dim">
          {copy.noteBody}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <button
            type="button"
            onClick={onSwitchToList}
            className="voice-chrome cursor-pointer border-b border-current pb-0.5 text-[10.5px] transition-opacity hover:opacity-70"
          >
            {copy.noteAction}
          </button>

          <button
            type="button"
            onClick={openWechat}
            className="voice-serif cursor-pointer border-b border-line-strong pb-0.5 text-[13px] text-dim transition-colors hover:border-current hover:text-ink"
          >
            {copy.noteWechat}
          </button>
        </div>
      </motion.aside>
    </div>
  );
}
