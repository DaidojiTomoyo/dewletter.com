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
      className="px-5 pt-14 pb-24 sm:px-9 sm:pt-20 sm:pb-32 lg:px-14"
    >
      <div className="mx-auto max-w-[1240px]">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="relative flex items-end justify-between gap-6 border-b border-line pb-5"
        >
          <div
            aria-hidden="true"
            className="editorial-calm-veil pointer-events-none absolute -inset-x-8 -inset-y-6 -z-10"
          />
          <div className="flex items-baseline gap-3.5">
            <h2 className="font-display sakura-title text-3xl font-medium tracking-[-0.02em] sm:text-4xl lg:text-[44px]">
              {copy.title}
            </h2>
            <span className="font-accent text-xl italic text-gold sm:text-2xl">
              ({paddedCount})
            </span>
          </div>

          <Link
            href={`/${locale}/projects`}
            className="atelier-pill group inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-[0.06em] text-fg transition-colors hover:border-accent-border hover:text-accent"
          >
            <span>{copy.allWorks}</span>
            <ArrowRight className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </motion.div>

        {/* Alternating Featured Works */}
        <div className="mt-10 space-y-8 sm:mt-12 sm:space-y-12">
          {featuredWorks.map((work, idx) => (
            <FeaturedCinemaChapter
              key={work.id}
              dict={dict}
              work={work}
              index={idx}
              total={featuredWorks.length}
            />
          ))}
        </div>

        {/* Paired Minimal Route Portals */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:mt-16 md:grid-cols-2 lg:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.72, ease: LUXURY_EASE }}
          >
            <Link
              href={`/${locale}/projects`}
              data-cursor-label="ARCHIVE →"
              className="atelier-surface-strong group relative flex h-full items-center justify-between gap-6 overflow-hidden rounded-[24px] p-7 transition-colors hover:border-accent-border sm:p-9"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-display sakura-title text-2xl font-medium tracking-[-0.02em] transition-transform duration-400 group-hover:translate-x-1.5 sm:text-3xl">
                  {copy.viewAllCta}
                </span>
                <span className="font-accent text-lg italic text-gold">
                  ({paddedCount})
                </span>
              </div>

              <MagneticButton strength={0.22} className="shrink-0">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent transition-all duration-300 group-hover:scale-105 group-hover:bg-cta group-hover:text-cta-fg">
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </MagneticButton>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.72, delay: 0.08, ease: LUXURY_EASE }}
          >
            <Link
              href={`/${locale}/about`}
              data-cursor-label="ABOUT →"
              className="atelier-surface-strong group relative flex h-full items-center justify-between gap-6 overflow-hidden rounded-[24px] p-7 transition-colors hover:border-gold-border sm:p-9"
            >
              <span className="font-display sakura-title text-2xl font-medium tracking-[-0.02em] transition-transform duration-400 group-hover:translate-x-1.5 sm:text-3xl">
                {dict.about.title}
              </span>

              <MagneticButton strength={0.22} className="shrink-0">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-border bg-gold-soft text-gold transition-all duration-300 group-hover:scale-105 group-hover:bg-cta group-hover:text-cta-fg">
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </MagneticButton>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
