"use client";

import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import { SakuraGlassCard } from "@/components/scene/SakuraGlassCard";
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
    <div
      data-hud-interactive
      className="pointer-events-auto relative w-full max-w-xl"
    >
      <div className="tabular-mono sakura-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] tracking-[0.18em] text-accent">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        <span>{copy.eyebrow}</span>
      </div>

      <h1 className="font-display sakura-title mt-5 whitespace-nowrap text-[clamp(2.25rem,4.6vw,4.15rem)] font-medium leading-[1.02] tracking-[-0.02em]">
        {SITE.name}
      </h1>

      <div className="font-accent mt-3 text-xl italic tracking-[0.02em] text-accent sm:text-2xl">
        {copy.taglineAccent}
      </div>

      <p className="mt-3.5 max-w-[38ch] text-pretty text-sm text-fg-soft sm:text-[0.98rem]">
        {copy.bio}
      </p>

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

      {/* Minimalist Editorial Spec Strip — authentic metadata for balanced visual weight */}
      <div className="mt-8 grid max-w-[460px] grid-cols-3 gap-3 border-t border-line pt-5">
        {copy.highlights.map((item) => (
          <div key={item.label} className="min-w-0">
            <div className="tabular-mono text-[9.5px] tracking-[0.16em] text-fg-muted">
              {item.label}
            </div>
            <div className="mt-1 truncate text-xs font-medium text-fg-soft">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div className="tabular-mono mt-6 inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-fg-muted">
        <ArrowDown className="h-3 w-3 text-accent/85" />
        <span>{copy.dragHint}</span>
      </div>
    </div>
  );
}

export function ProjectsPanel({ dict }: { dict: SiteDictionary }) {
  const copy = dict.projects;

  return (
    <SakuraGlassCard className="w-full max-w-[460px] p-6 sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <span className="tabular-mono text-[10px] tracking-[0.16em] text-accent">
          {copy.eyebrow}
        </span>
        <span className="font-accent text-lg italic text-fg-muted">02</span>
      </div>

      <h2 className="font-display sakura-title mt-1.5 text-3xl font-medium">
        {copy.title}
      </h2>

      <div className="mt-5 space-y-3">
        {/* Real Active Repository: dewletter.com */}
        <a
          href={SITE.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="group block rounded-2xl border border-line p-4.5 transition-all duration-200 hover:border-accent-border"
          style={{ backgroundColor: "var(--bg-panel-inner)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="tabular-mono inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {copy.repoStatus}
            </span>
            <span className="tabular-mono inline-flex items-center gap-1 text-[11px] text-fg-soft group-hover:text-accent">
              {copy.viewSource}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="tabular-mono text-xs text-fg-muted">00</span>
            <span className="font-mono text-sm font-medium text-fg transition-colors group-hover:text-accent sm:text-[15px]">
              {SITE.repoFullName}
            </span>
          </div>

          <p className="mt-1.5 text-xs text-fg-soft">{copy.repoDesc}</p>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {["Next.js", "Three.js", "Cloudflare"].map((tech) => (
              <span
                key={tech}
                className="tabular-mono rounded-full border border-line bg-accent-soft px-2.5 py-0.5 text-[10px] text-fg-soft"
              >
                {tech}
              </span>
            ))}
          </div>
        </a>

        {/* Honest Upcoming Slot */}
        <div className="flex items-center justify-between rounded-2xl border border-dashed border-line-strong/70 px-4.5 py-3.5">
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
          className="group inline-flex items-center gap-1.5 text-xs font-medium text-fg-soft transition-colors hover:text-accent"
        >
          <span>{copy.moreOnGithub}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <span className="tabular-mono text-[10px] text-fg-muted">
          @{SITE.githubHandle}
        </span>
      </div>
    </SakuraGlassCard>
  );
}

export function WritingPanel({ dict }: { dict: SiteDictionary }) {
  const copy = dict.writing;

  return (
    <SakuraGlassCard className="w-full max-w-[460px] p-6 sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <span className="tabular-mono text-[10px] tracking-[0.16em] text-accent">
          {copy.eyebrow}
        </span>
        <span className="tabular-mono rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-[9.5px] tracking-[0.12em] text-accent">
          {copy.statusBadge}
        </span>
      </div>

      <h2 className="font-display sakura-title mt-1.5 text-3xl font-medium">
        {copy.title}
      </h2>

      <p className="mt-3 text-pretty text-sm text-fg-soft">
        {copy.placeholderBody}
      </p>

      <div className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4">
        {copy.topics.map((topic) => (
          <span
            key={topic}
            className="tabular-mono rounded-full border border-line bg-accent-soft px-2.5 py-0.5 text-[10px] text-fg-soft"
          >
            {topic}
          </span>
        ))}
      </div>
    </SakuraGlassCard>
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
    <SakuraGlassCard className="w-full max-w-[460px] p-6 sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <span className="tabular-mono text-[10px] tracking-[0.16em] text-accent">
          {copy.eyebrow}
        </span>
        <span className="font-accent text-lg italic text-fg-muted">04</span>
      </div>

      <h2 className="font-display sakura-title mt-1.5 text-3xl font-medium">
        {SITE.name}
      </h2>
      <p className="mt-2 text-pretty text-sm text-fg-soft">{copy.bio}</p>

      <dl className="mt-5 divide-y divide-line border-y border-line text-xs sm:text-sm">
        <div className="flex items-center justify-between py-2.5">
          <dt className="tabular-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
            {copy.labels.domain}
          </dt>
          <dd className="tabular-mono text-fg">{SITE.domain}</dd>
        </div>

        <div className="flex items-center justify-between py-2.5">
          <dt className="tabular-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
            {copy.labels.github}
          </dt>
          <dd>
            <a
              href={SITE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="tabular-mono inline-flex items-center gap-1 text-accent hover:underline"
            >
              <span>@{SITE.githubHandle}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </dd>
        </div>

        <div className="flex items-center justify-between py-2.5">
          <dt className="tabular-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
            {copy.labels.project}
          </dt>
          <dd>
            <a
              href={SITE.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="tabular-mono inline-flex items-center gap-1 text-fg-soft transition-colors hover:text-accent"
            >
              <span>{SITE.repoFullName}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </dd>
        </div>
      </dl>

      <div className="tabular-mono mt-4 flex items-center justify-between gap-3 text-[10px] text-fg-muted">
        <span>{copy.footerNote}</span>
        <button
          type="button"
          onClick={onBackToTop}
          className="group inline-flex cursor-pointer items-center gap-1 text-fg-soft transition-colors hover:text-accent"
        >
          <span>{copy.backToTop}</span>
          <ArrowUp className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
        </button>
      </div>
    </SakuraGlassCard>
  );
}
