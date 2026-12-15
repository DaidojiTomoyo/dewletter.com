"use client";

import { ArrowRight, ArrowUp, ArrowUpRight, Move } from "lucide-react";
import { ChromeGlassCard } from "@/components/scene/ChromeGlassCard";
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

  return (
    <div data-hud-interactive className="pointer-events-auto max-w-2xl">
      <div className="tabular-mono inline-flex items-center gap-2 rounded-full border border-line bg-void/65 px-3 py-1 text-[10px] tracking-[0.18em] text-chrome backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-chrome shadow-[0_0_10px_rgba(204,224,250,0.9)]" />
        <span>{copy.eyebrow}</span>
      </div>

      <h1 className="font-display chrome-text mt-5 whitespace-nowrap text-[clamp(1.85rem,3.6vw,3.4rem)] font-semibold leading-[1.04] tracking-[-0.03em]">
        {SITE.name}
      </h1>

      <div className="font-accent mt-3.5 text-xl italic tracking-[0.02em] text-chrome sm:text-2xl">
        {copy.taglineAccent}
      </div>

      <p className="mt-3 max-w-[38ch] text-sm text-fg-soft sm:text-[0.96rem]">
        {copy.bio}
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onExploreProjects}
          className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-void shadow-[0_8px_30px_-8px_rgba(204,224,250,0.45)] transition-all duration-200 hover:bg-chrome"
        >
          <span>{copy.primaryCta}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>

        <a
          href={SITE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="glass-pill group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:border-line-strong"
        >
          <span>{copy.secondaryCta}</span>
          <ArrowUpRight className="h-4 w-4 text-fg-soft transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-chrome" />
        </a>
      </div>

      <div className="tabular-mono mt-7 inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-fg-muted">
        <Move className="h-3 w-3 text-chrome/80" />
        <span>{copy.dragHint}</span>
      </div>
    </div>
  );
}

export function ProjectsPanel({ dict }: { dict: SiteDictionary }) {
  const copy = dict.projects;

  return (
    <ChromeGlassCard className="w-full max-w-md p-6 sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <span className="tabular-mono text-[10px] tracking-[0.16em] text-chrome">
          {copy.eyebrow}
        </span>
        <span className="font-accent text-lg italic text-fg-muted">02</span>
      </div>

      <h2 className="font-display chrome-text mt-1.5 text-2xl font-semibold sm:text-[1.8rem]">
        {copy.title}
      </h2>

      <div className="mt-5 space-y-3">
        {/* Real Active Repository: dewletter.com */}
        <a
          href={SITE.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="group block rounded-2xl border border-line bg-void/65 p-4.5 transition-all duration-200 hover:border-chrome/45 hover:bg-void/85"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="tabular-mono inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-chrome">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]" />
              {copy.repoStatus}
            </span>
            <span className="tabular-mono inline-flex items-center gap-1 text-[11px] text-fg-soft group-hover:text-chrome">
              {copy.viewSource}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="tabular-mono text-xs text-fg-muted">00</span>
            <span className="font-mono text-sm font-medium text-fg transition-colors group-hover:text-chrome sm:text-[15px]">
              {SITE.repoFullName}
            </span>
          </div>

          <p className="mt-1.5 text-xs text-fg-soft">{copy.repoDesc}</p>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {["Next.js", "Three.js", "GLSL"].map((tech) => (
              <span
                key={tech}
                className="tabular-mono rounded-full border border-line bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-fg-soft"
              >
                {tech}
              </span>
            ))}
          </div>
        </a>

        {/* Honest Upcoming Slot */}
        <div className="flex items-center justify-between rounded-2xl border border-dashed border-line-strong/60 bg-void/30 px-4.5 py-3.5">
          <div className="flex items-baseline gap-2">
            <span className="tabular-mono text-xs text-fg-muted">
              {copy.upcomingNum}
            </span>
            <span className="text-sm text-fg-soft">{copy.upcomingTitle}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <a
          href={SITE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-1.5 text-xs font-medium text-fg-soft transition-colors hover:text-chrome"
        >
          <span>{copy.moreOnGithub}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <span className="tabular-mono text-[10px] text-fg-muted">
          @{SITE.githubHandle}
        </span>
      </div>
    </ChromeGlassCard>
  );
}

export function WritingPanel({ dict }: { dict: SiteDictionary }) {
  const copy = dict.writing;

  return (
    <ChromeGlassCard className="w-full max-w-sm p-6 sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <span className="tabular-mono text-[10px] tracking-[0.16em] text-chrome">
          {copy.eyebrow}
        </span>
        <span className="tabular-mono rounded-full border border-line bg-white/[0.04] px-2.5 py-0.5 text-[9.5px] tracking-[0.12em] text-fg-soft">
          {copy.statusBadge}
        </span>
      </div>

      <h2 className="font-display chrome-text mt-1.5 text-2xl font-semibold sm:text-[1.8rem]">
        {copy.title}
      </h2>

      <p className="mt-3 text-sm text-fg-soft">{copy.placeholderBody}</p>

      <div className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4">
        {copy.topics.map((topic) => (
          <span
            key={topic}
            className="tabular-mono rounded-full border border-line bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-fg-soft/85"
          >
            {topic}
          </span>
        ))}
      </div>
    </ChromeGlassCard>
  );
}

export function AboutPanel({
  dict,
  onBackToTop,
}: {
  dict: SiteDictionary;
  onBackToTop: () => void;
}) {
  const copy = dict.about;

  return (
    <ChromeGlassCard className="w-full max-w-lg p-6 sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <span className="tabular-mono text-[10px] tracking-[0.16em] text-chrome">
          {copy.eyebrow}
        </span>
        <span className="font-accent text-lg italic text-fg-muted">04</span>
      </div>

      <h2 className="font-display chrome-text mt-1.5 text-2xl font-semibold sm:text-[1.8rem]">
        {SITE.name}
      </h2>
      <p className="mt-2 text-sm text-fg-soft">{copy.bio}</p>

      <dl className="mt-5 divide-y divide-line border-y border-line text-xs sm:text-sm">
        <div className="flex items-center justify-between py-2.5">
          <dt className="tabular-mono text-[10px] uppercase tracking-[0.12em] text-fg-soft/80">
            {copy.labels.domain}
          </dt>
          <dd className="tabular-mono text-fg">{SITE.domain}</dd>
        </div>

        <div className="flex items-center justify-between py-2.5">
          <dt className="tabular-mono text-[10px] uppercase tracking-[0.12em] text-fg-soft/80">
            {copy.labels.github}
          </dt>
          <dd>
            <a
              href={SITE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="tabular-mono inline-flex items-center gap-1 text-chrome hover:underline"
            >
              <span>@{SITE.githubHandle}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </dd>
        </div>

        <div className="flex items-center justify-between py-2.5">
          <dt className="tabular-mono text-[10px] uppercase tracking-[0.12em] text-fg-soft/80">
            {copy.labels.project}
          </dt>
          <dd>
            <a
              href={SITE.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="tabular-mono inline-flex items-center gap-1 text-fg-soft transition-colors hover:text-chrome"
            >
              <span>{SITE.repoFullName}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </dd>
        </div>
      </dl>

      <div className="tabular-mono mt-4 flex items-center justify-between gap-3 text-[10px] text-fg-soft/75">
        <span>{copy.footerNote}</span>
        <button
          type="button"
          onClick={onBackToTop}
          className="group inline-flex cursor-pointer items-center gap-1 text-fg-soft transition-colors hover:text-chrome"
        >
          <span>{copy.backToTop}</span>
          <ArrowUp className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
        </button>
      </div>
    </ChromeGlassCard>
  );
}
