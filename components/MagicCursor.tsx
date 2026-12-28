"use client";

import { useEffect, useRef, useState } from "react";
import { WandCursor, COLORS, drawSpark, type Spark } from "@/components/WandCursor";

const DESKTOP = "(hover: hover) and (pointer: fine) and (min-width: 1024px)";

/** Wand cursor on desktop; just a sparkle burst on click/tap in small windows. */
export function MagicCursor() {
  const [desktop, setDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (desktop === null) return null;
  return desktop ? <WandCursor key="wand" /> : <ClickSparkles key="sparkles" />;
}

function ClickSparkles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const d = Math.min(window.devicePixelRatio, 2);
      cv.width = W * d;
      cv.height = H * d;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const sparks: Spark[] = [];
    let raf = 0;
    let running = false;

    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.max) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.95;
        s.vy = s.vy * 0.95 + 0.04;
        s.rot += 0.04;
        drawSpark(ctx, s);
      }
      ctx.globalCompositeOperation = "source-over";
      if (sparks.length) raf = requestAnimationFrame(loop);
      else running = false;
    };

    const onDown = (e: PointerEvent) => {
      if (reduce) return;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + Math.random() * 0.3;
        const sp = 1.6 + Math.random() * 3.2;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 0.6,
          life: 0,
          max: 34 + Math.random() * 26,
          size: 3.5 + Math.random() * 5,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          rot: Math.random() * Math.PI,
        });
      }
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    window.addEventListener("pointerdown", onDown, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[99]" />;
}
