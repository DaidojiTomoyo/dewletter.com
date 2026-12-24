"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, X } from "lucide-react";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
import type { SiteDictionary } from "@/lib/i18n";
import { SITE } from "@/lib/site";

interface WechatOfficialModalProps {
  dict: SiteDictionary;
}

const GALLERY_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Museum Ex-Libris / Archival Print Card modal for WeChat Official Account ("又要睡觉了"):
 * - Sharp 2px micro-radius matching CuratorNoteCard & monograph option chips
 * - Warm archival cotton-paper mat (#f6f5f1) framing the native <img> QR code
 *   so WeChat / mobile browsers support native long-press QR recognition
 * - One-tap account name copy fallback for mobile visitors
 */
export function WechatOfficialModal({ dict }: WechatOfficialModalProps) {
  const { wechatOpen, closeWechat } = useSiteExperience();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const copy = dict.wechat;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!wechatOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeWechat();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeWechat, wechatOpen]);

  const handleCopyName = useCallback(async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SITE.wechat.name);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const el = document.createElement("textarea");
        el.value = SITE.wechat.name;
        el.setAttribute("readonly", "");
        el.style.position = "fixed";
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        document.body.appendChild(el);
        el.select();
        ok = document.execCommand("copy");
        document.body.removeChild(el);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  }, []);

  return (
    <AnimatePresence>
      {wechatOpen ? (
        <motion.div
          key="wechat-ex-libris-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={SITE.wechat.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: GALLERY_EASE }}
          onClick={closeWechat}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/72 px-5 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.3, ease: GALLERY_EASE }}
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "var(--note-bg)",
              color: "var(--note-ink)",
            }}
            className="relative w-full max-w-[332px] rounded-[2px] border border-line-strong p-6 shadow-[0_28px_80px_rgba(0,0,0,0.65)]"
          >
            {/* Top Kicker & Rotating Close Button */}
            <div className="flex items-center justify-between gap-3 border-b border-line pb-3.5">
              <span className="voice-chrome text-[10px] text-dim">
                {copy.kicker}
              </span>
              <button
                type="button"
                onClick={closeWechat}
                aria-label={copy.closeAria}
                className="group -mr-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-dim transition-colors hover:text-ink"
              >
                <X className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
              </button>
            </div>

            {/* Warm Archival Paper Mat Framing the Native <img> QR (enables mobile long-press recognition) */}
            <div className="mt-5 border border-line bg-[#f6f5f1] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SITE.wechat.qrImage}
                alt={`${SITE.wechat.name} QR Code`}
                width={680}
                height={680}
                className="aspect-square h-auto w-full block"
              />
            </div>

            {/* Account Title & Subtle Editorial Hint */}
            <div className="mt-4 text-center">
              <div className="voice-serif text-[21px] leading-snug font-medium tracking-[0.01em]">
                {SITE.wechat.name}
              </div>
              <p className="voice-serif mt-1 text-[13.5px] text-dim">
                {copy.scanHint}
              </p>
            </div>

            {/* Hairline Copy Action */}
            <div className="mt-5 border-t border-line pt-4">
              <button
                type="button"
                onClick={handleCopyName}
                className="voice-chrome flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-line-strong px-4 text-[10.5px] transition-colors hover:bg-ink hover:text-bg"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-live" />
                    <span>{copy.copiedName}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copy.copyName}</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
