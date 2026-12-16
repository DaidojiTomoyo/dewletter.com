"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/site/MagneticButton";
import type { SiteDictionary } from "@/lib/i18n";
import { getCurrentYear, SITE } from "@/lib/site";

export function OverviewPanel({
  dict,
  onExploreProjects,
}: {
  dict: SiteDictionary;
  onExploreProjects: () => void;
}) {
  const copy = dict.overview;
  const currentYear = getCurrentYear();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 480], [0, -52]);
  const heroOpacity = useTransform(scrollY, [0, 390], [1, 0.08]);

  return (
    <motion.div
      data-hud-interactive
      style={{ y: heroY, opacity: heroOpacity }}
      className="hero-mobile-surface pointer-events-auto relative w-full max-w-[580px] will-change-transform"
    >
      {/* Architectural Hairline Coordinate Eyebrow (Zero bubble pill) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="tabular-mono flex items-center gap-3 text-[10.5px] tracking-[0.24em] text-accent uppercase"
      >
        <span>{SITE.domain}</span>
        <span className="h-px w-10 bg-accent/45" />
        <span suppressHydrationWarning className="text-fg-muted">
          {currentYear}
        </span>
      </motion.div>

      {/* Masked Editorial Split-Line Rising Display Signature (Always 1 line!) */}
      <div className="mt-5 overflow-hidden py-1">
        <motion.h1
          initial={{ y: "105%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="font-display sakura-title whitespace-nowrap text-[clamp(2.35rem,5.2vw,4.95rem)] font-medium leading-[1.02] tracking-[-0.025em]"
        >
          {SITE.name}
        </motion.h1>
      </div>

      {/* Hairline Rule + Magnetic Actions */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="mt-8 flex flex-wrap items-center gap-6 border-t border-line/80 pt-6"
      >
        <MagneticButton strength={0.22}>
          <button
            type="button"
            onClick={onExploreProjects}
            className="group inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-fg transition-colors hover:text-accent"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent transition-all duration-300 group-hover:scale-105 group-hover:bg-cta group-hover:text-cta-fg">
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </span>
            <span className="editorial-link tracking-[0.06em]">
              {copy.primaryCta}
            </span>
          </button>
        </MagneticButton>

        <span aria-hidden="true" className="h-4 w-px bg-line-strong" />

        <MagneticButton strength={0.18}>
          <a
            href={SITE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="editorial-link group inline-flex items-center gap-1.5 text-sm font-medium text-fg-soft transition-colors hover:text-fg"
          >
            <span>{copy.secondaryCta}</span>
            <ArrowUpRight className="h-4 w-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </MagneticButton>
      </motion.div>
    </motion.div>
  );
}
