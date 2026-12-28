"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { PROJECTS, SHOTS } from "@/lib/site";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const EASE = [0.76, 0, 0.24, 1] as const;

function fitRect(ratio: number): Rect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mx = vw < 640 ? 16 : 40;
  const top = 76;
  const bottom = vw < 640 ? 120 : 84;
  const maxW = vw - mx * 2;
  const maxH = vh - top - bottom;
  let w = maxW;
  let h = w / ratio;
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }
  return { x: (vw - w) / 2, y: top + (maxH - h) / 2, w, h };
}

const toStyle = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h });

export function FocusView({
  index,
  origin,
  getRect,
  onIndex,
  onClosed,
}: {
  index: number;
  origin: Rect | null;
  getRect: (i: number) => Rect | null;
  onIndex: (i: number) => void;
  onClosed: () => void;
}) {
  const shot = SHOTS[index];
  const project = PROJECTS[shot.project];
  const [target, setTarget] = useState<Rect>(() => fitRect(shot.ratio));
  const [closing, setClosing] = useState<Rect | "fade" | null>(null);

  useEffect(() => {
    const onResize = () => setTarget(fitRect(SHOTS[index].ratio));
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [index]);

  const close = useCallback(() => {
    if (closing) return;
    setClosing(getRect(index) ?? "fade");
  }, [closing, getRect, index]);

  const go = useCallback(
    (d: number) => {
      if (closing) return;
      onIndex((index + d + SHOTS.length) % SHOTS.length);
    },
    [closing, index, onIndex]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go]);

  const frameAnimate =
    closing === null
      ? { ...toStyle(target), opacity: 1 }
      : closing === "fade"
        ? { ...toStyle(target), opacity: 0 }
        : { ...toStyle(closing), opacity: 1 };

  return (
    <div className="fixed inset-0 z-30">
      {/* backdrop */}
      <motion.div
        className="absolute inset-0 bg-paper"
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        onClick={close}
        data-cursor="Close"
      />

      {/* image frame */}
      <motion.div
        className="absolute overflow-hidden"
        initial={origin ? { ...toStyle(origin), opacity: 1 } : { ...toStyle(target), opacity: 0 }}
        animate={frameAnimate}
        transition={{ duration: 0.9, ease: EASE }}
        onAnimationComplete={() => closing && onClosed()}
        onClick={close}
        data-cursor="Close"
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={shot.src}
            src={shot.src}
            alt={shot.title}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            draggable={false}
          />
        </AnimatePresence>
      </motion.div>

      {/* minimal caption bar */}
      <motion.div
        className="t absolute inset-x-0 bottom-0 grid grid-cols-2 items-end gap-y-3 gutter pb-5 md:grid-cols-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: closing ? 0 : 1, y: closing ? 10 : 0 }}
        transition={{ duration: 0.5, delay: closing ? 0 : 0.45 }}
      >
        <div className="flex gap-3">
          <span className="tabular-nums text-mute">
            {String(index + 1).padStart(2, "0")} / {SHOTS.length}
          </span>
          <span className="font-sans normal-case tracking-normal">{shot.title}</span>
        </div>

        <div className="order-3 col-span-2 flex justify-center gap-6 md:order-none md:col-span-1">
          <button type="button" onClick={() => go(-1)} className="u text-mute hover:text-ink" data-cursor="">
            Prev
          </button>
          <button type="button" onClick={close} className="u" data-cursor="">
            Close
          </button>
          <button type="button" onClick={() => go(1)} className="u text-mute hover:text-ink" data-cursor="">
            Next
          </button>
        </div>

        <div className="flex justify-end">
          <a href={project.url} target="_blank" rel="noreferrer" className="u" data-cursor="">
            {project.name} ↗
          </a>
        </div>
      </motion.div>
    </div>
  );
}
