"use client";

import { SakuraMark } from "@/components/site/SakuraMark";
import { SITE } from "@/lib/site";

export function MarqueeBand() {
  const items = SITE.marqueeItems;

  return (
    <section
      aria-label="Highlights"
      className="marquee-wrap relative w-full overflow-hidden border-y border-line py-4 backdrop-blur-md sm:py-4.5"
      style={{ backgroundColor: "var(--bg-panel-inner)" }}
    >
      <div className="marquee-mask w-full overflow-hidden">
        <div className="marquee-track flex items-center">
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
                        ? "font-display whitespace-nowrap px-6 text-lg italic tracking-[0.02em] text-fg sm:px-8 sm:text-xl"
                        : "tabular-mono whitespace-nowrap px-6 text-[11px] tracking-[0.2em] text-fg-soft sm:px-8"
                    }
                  >
                    {item.text}
                  </span>
                  <SakuraMark className="h-3 w-3 shrink-0 text-accent/80" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
