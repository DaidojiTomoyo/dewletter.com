"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useView } from "@/components/ViewContext";
import { SITE } from "@/lib/site";

export function Footer() {
  const pathname = usePathname();
  const { focus, introDone } = useView();
  const [qr, setQr] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const home = pathname === "/";
  const hide = (home && !introDone) || focus !== null;

  useEffect(() => {
    if (!qr) return;
    const close = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) {
        // swallow this press so it doesn't also open an image underneath
        e.stopPropagation();
        e.preventDefault();
        setQr(false);
      }
    };
    window.addEventListener("pointerdown", close, true);
    return () => window.removeEventListener("pointerdown", close, true);
  }, [qr]);

  return (
    <motion.footer
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 gutter pb-5"
      initial={{ opacity: home ? 0 : 1, y: home ? 10 : 0 }}
      animate={{ opacity: hide ? 0 : 1, y: hide ? 10 : 0 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="t flex items-end justify-between">
        <span className="text-mute">© {new Date().getFullYear()}</span>

        <div ref={box} className={`relative flex gap-3.5 sm:gap-5 ${!hide ? "pointer-events-auto" : ""}`}>
          <AnimatePresence>
            {qr && (
              <motion.div
                className="absolute bottom-7 left-0 w-44 bg-[#e6e2da] p-3 text-[#111] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]"
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: "bottom left" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={SITE.wechat.qr} alt={`公众号 ${SITE.wechat.name}`} className="aspect-square w-full object-contain" />
                <p className="mt-2 text-center font-sans text-[11px] normal-case tracking-normal">{SITE.wechat.name}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <button type="button" onClick={() => setQr((v) => !v)} className="u text-mute transition-colors hover:text-ink" data-active={qr} data-cursor="">
            WeChat
          </button>
          <a href={SITE.x} target="_blank" rel="noreferrer" className="u text-mute transition-colors hover:text-ink" data-cursor="">
            X
          </a>
          <a href={SITE.instagram} target="_blank" rel="noreferrer" className="u text-mute transition-colors hover:text-ink" data-cursor="">
            Instagram
          </a>
          <a href={SITE.github} target="_blank" rel="noreferrer" className="u text-mute transition-colors hover:text-ink" data-cursor="">
            GitHub
          </a>
        </div>
      </div>
    </motion.footer>
  );
}
