"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/site/MagneticButton";
import type { Locale, SiteDictionary } from "@/lib/i18n";
import { getCurrentYear, SITE } from "@/lib/site";

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

export function OverviewPanel({
  locale,
  dict,
  onExploreProjects,
}: {
  locale: Locale;
  dict: SiteDictionary;
  onExploreProjects: () => void;
}) {
  const copy = dict.hero;
  const currentYear = getCurrentYear();

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 520], [0, -48]);
  const heroOpacity = useTransform(scrollY, [0, 440], [1, 0.08]);

  return (
    <motion.div
      style={{ y: heroY, opacity: heroOpacity }}
      className="relative w-full max-w-[580px] will-change-transform"
    >
      {/* Subtle Desktop Radial Calm Halo */}
      <div
        aria-hidden="true"
        className="editorial-calm-veil pointer-events-none absolute -inset-x-12 -inset-y-10 -z-10 hidden md:block"
      />

      {/* Domain + Year Coordinate */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: LUXURY_EASE }}
        className="tabular-mono flex items-center gap-3 text-[10.5px] tracking-[0.24em] text-accent uppercase"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_8px_var(--accent-gold)]" />
        <span>{SITE.domain}</span>
        <span className="h-px w-8 bg-line-strong sm:w-10" />
        <span suppressHydrationWarning className="text-fg-muted">
          {currentYear}
        </span>
      </motion.div>

      {/* Monumental Display Signature */}
      <div className="mt-5 overflow-hidden py-1">
        <motion.h1
          initial={{ y: "106%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.06, ease: LUXURY_EASE }}
          className="font-display sakura-title whitespace-nowrap text-[clamp(2.4rem,5.4vw,5.1rem)] leading-[1.02] font-medium tracking-[-0.025em]"
        >
          {SITE.name}
        </motion.h1>
      </div>

      {/* Hairline + Primary & Secondary Actions */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.18, ease: LUXURY_EASE }}
        className="mt-8 flex flex-wrap items-center gap-4 border-t border-line pt-7 sm:gap-5"
      >
        <MagneticButton strength={0.2}>
          <button
            type="button"
            onClick={onExploreProjects}
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-cta px-5 py-3 text-xs font-medium tracking-[0.08em] text-cta-fg shadow-[0_14px_34px_-12px_rgba(0,0,0,0.45)] transition-all duration-300 hover:bg-cta-hover sm:px-6 sm:text-[13px]"
          >
            <span>{copy.primaryCta}</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>
        </MagneticButton>

        <MagneticButton strength={0.16}>
          <Link
            href={`/${locale}/about`}
            className="atelier-pill group inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium tracking-[0.06em] text-fg transition-colors hover:border-accent-border hover:text-accent sm:px-5 sm:text-[13px]"
          >
            <span>{copy.secondaryCta}</span>
            <ArrowRight className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </MagneticButton>

        <a
          href={SITE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="editorial-link group inline-flex items-center gap-1 text-xs font-medium tracking-[0.06em] text-fg-soft transition-colors hover:text-fg"
        >
          <span>GitHub</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </motion.div>
    </motion.div>
  );
}
