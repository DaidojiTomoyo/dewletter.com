"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { SiteDictionary } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export function OverviewPanel({
  dict,
  onExploreProjects,
}: {
  dict: SiteDictionary;
  onExploreProjects: () => void;
}) {
  const copy = dict.overview;
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 460], [0, -44]);
  const heroOpacity = useTransform(scrollY, [0, 380], [1, 0.14]);
  const heroScale = useTransform(scrollY, [0, 460], [1, 0.965]);

  return (
    <motion.div
      data-hud-interactive
      style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
      className="hero-mobile-surface pointer-events-auto relative w-full max-w-[520px] will-change-transform"
    >
      <div className="tabular-mono sakura-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] tracking-[0.18em] text-accent">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        <span>{SITE.domain}</span>
      </div>

      <h1 className="font-display sakura-title mt-5 whitespace-nowrap text-[clamp(2.2rem,4.8vw,4.45rem)] font-medium leading-[1.02] tracking-[-0.02em]">
        {SITE.name}
      </h1>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onExploreProjects}
          className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-cta px-5 py-2.5 text-sm font-medium text-cta-fg transition-all duration-200 hover:bg-cta-hover"
        >
          <span>{copy.primaryCta}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>

        <a
          href={SITE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="sakura-pill group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:border-accent-border"
        >
          <span>{copy.secondaryCta}</span>
          <ArrowUpRight className="h-4 w-4 text-fg-soft transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
        </a>
      </div>
    </motion.div>
  );
}
