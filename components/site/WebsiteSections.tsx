"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { MagneticButton } from "@/components/site/MagneticButton";
import { FeaturedCinemaChapter } from "@/components/site/projects/FeaturedCinemaChapter";
import type { Locale, SiteDictionary } from "@/lib/i18n";
import { getAllWorks, getFeaturedWorks } from "@/lib/works";

const REVEAL_VIEWPORT = { once: true, amount: 0.16 } as const;
const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

export function ProjectsSection({
  locale,
  dict,
}: {
  locale: Locale;
  dict: SiteDictionary;
}) {
  const copy = dict.projects;
  const featuredWorks = useMemo(() => getFeaturedWorks(dict), [dict]);
  const totalCount = useMemo(() => getAllWorks(dict).length, [dict]);
  const paddedCount = String(totalCount).padStart(2, "0");

  return (
    <section
      id="featured"
      className="px-5 py-24 sm:px-9 sm:py-32 lg:px-14"
    >
      <div className="mx-auto max-w-[1220px]">
        {/* Architectural Hairline Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="relative flex items-end justify-between gap-6 border-b border-line pb-5"
        >
          <div
            aria-hidden="true"
            className="editorial-scrim pointer-events-none absolute -inset-x-10 -inset-y-6 -z-10"
          />
          <div className="flex items-baseline gap-4">
            <h2 className="font-display sakura-title sakura-title-drop text-3xl font-medium tracking-[-0.015em] sm:text-4xl">
              {copy.title}
            </h2>
            <span className="tabular-mono text-xs tracking-[0.18em] text-accent">
              ({paddedCount})
            </span>
          </div>

          <Link
            href={`/${locale}/projects`}
            className="editorial-link kinetic-text-glow group inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.08em] text-fg-soft transition-colors hover:text-fg"
          >
            <span>{copy.allWorks}</span>
            <ArrowRight className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </motion.div>

        {/* Widescreen 16:9 Cinema Featured Chapters Separated by Unhurried Sakura Breathing Space */}
        <div className="mt-10 sm:mt-14">
          {featuredWorks.map((work, idx) => (
            <div key={work.id}>
              {idx > 0 ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none h-[16vh] w-full sm:h-[24vh]"
                />
              ) : null}
              <FeaturedCinemaChapter
                dict={dict}
                work={work}
                index={idx}
                total={featuredWorks.length}
              />
            </div>
          ))}
        </div>

        {/* Precision Calibrated Scale Ruler (Yehor Herasymenko '26 motif) */}
        <div
          aria-hidden="true"
          className="tabular-mono mt-16 flex items-center justify-center gap-4 text-[10px] tracking-[0.2em] text-fg-muted sm:mt-24"
        >
          <span>01</span>
          <div className="flex items-center gap-2.5">
            {Array.from({ length: 11 }).map((_, idx) => (
              <span
                key={idx}
                className={`block w-px ${
                  idx === 0 || idx === 5 || idx === 10
                    ? "h-3.5 bg-accent/80"
                    : "h-2 bg-line-strong"
                }`}
              />
            ))}
          </div>
          <span>{paddedCount}</span>
        </div>

        {/* MONUMENTAL FULL-WIDTH ARCHIVE PORTAL -> `/[lang]/projects` */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.75, ease: LUXURY_EASE }}
          className="mt-10 sm:mt-14"
        >
          <Link
            href={`/${locale}/projects`}
            data-cursor-label="ARCHIVE →"
            className="editorial-band-veil group relative flex flex-col items-start justify-between gap-6 border-y border-line px-4 py-10 transition-colors duration-500 hover:border-accent-border sm:flex-row sm:items-center sm:px-8 sm:py-14"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 origin-center scale-y-0 bg-accent-soft transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
            />

            <div className="relative z-10 flex items-baseline gap-4 sm:gap-6">
              <span className="font-display sakura-title sakura-title-drop text-4xl font-medium tracking-[-0.02em] transition-transform duration-500 ease-out group-hover:translate-x-3 sm:text-6xl lg:text-[64px]">
                {copy.viewAllCta}
              </span>
              <span className="tabular-mono text-sm tracking-[0.16em] text-accent sm:text-base">
                ({paddedCount})
              </span>
            </div>

            <MagneticButton strength={0.25} className="relative z-10 shrink-0">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent transition-all duration-400 group-hover:scale-110 group-hover:bg-cta group-hover:text-cta-fg sm:h-16 sm:w-16">
                <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </MagneticButton>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
