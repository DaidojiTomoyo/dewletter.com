"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { SakuraMark } from "@/components/site/SakuraMark";
import { SITE } from "@/lib/site";

/**
 * Scroll-velocity reactive kinetic marquee (Locomotive / Awwwards SOTD signature).
 * Cruises smoothly at idle, accelerates with scroll momentum, and reverses
 * direction fluidly when scrolling upward.
 */
export function MarqueeBand() {
  const items = SITE.marqueeItems;
  const baseX = useMotionValue(0);
  const directionRef = useRef(-1);
  const hoveredRef = useRef(false);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 48,
    stiffness: 360,
  });
  const velocityFactor = useTransform(smoothVelocity, [-2400, 0, 2400], [-4.5, 0, 4.5], {
    clamp: true,
  });

  useAnimationFrame((_, delta) => {
    const dt = Math.min(delta, 48) / 1000;
    const vf = velocityFactor.get();

    if (vf < -0.08) {
      directionRef.current = 1;
    } else if (vf > 0.08) {
      directionRef.current = -1;
    }

    const baseSpeed = hoveredRef.current ? 1.1 : 2.35; // percent per second
    const moveBy =
      directionRef.current * baseSpeed * dt +
      directionRef.current * Math.abs(vf) * baseSpeed * 0.9 * dt;

    let next = baseX.get() + moveBy;
    // Seamless modular wrap across [-50%, 0%) since track holds 2 identical halves
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    baseX.set(next);
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  return (
    <section
      aria-label="Highlights"
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      className="relative w-full overflow-hidden border-y border-line py-5 backdrop-blur-sm sm:py-6"
      style={{ backgroundColor: "var(--bg-editorial-scrim-mid)" }}
    >
      <div className="marquee-mask w-full overflow-hidden">
        <motion.div
          style={{ x }}
          className="flex w-max items-center will-change-transform"
        >
          {[0, 1].map((copyIdx) => (
            <div
              key={copyIdx}
              aria-hidden={copyIdx === 1}
              className="flex shrink-0 items-center"
            >
              {items.map((item, idx) => (
                <div
                  key={`${copyIdx}-${idx}`}
                  className="flex shrink-0 items-center"
                >
                  <span
                    className={
                      item.style === "serif"
                        ? "font-display whitespace-nowrap px-7 text-2xl italic tracking-[0.015em] text-fg sm:px-10 sm:text-[28px]"
                        : "tabular-mono whitespace-nowrap px-7 text-[11px] tracking-[0.26em] text-fg-soft uppercase sm:px-10"
                    }
                  >
                    {item.text}
                  </span>
                  <SakuraMark className="h-3 w-3 shrink-0 text-accent/70" />
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
