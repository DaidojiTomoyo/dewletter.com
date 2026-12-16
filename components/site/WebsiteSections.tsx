"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { SakuraGlassCard } from "@/components/scene/SakuraGlassCard";
import { SakuraMark } from "@/components/site/SakuraMark";
import type { SiteDictionary } from "@/lib/i18n";
import { SITE } from "@/lib/site";

const REVEAL_VIEWPORT = { once: false, amount: 0.14 } as const;
const REVEAL_TRANSITION = {
  duration: 0.65,
  ease: [0.22, 1, 0.36, 1] as const,
};

export function ProjectsSection({ dict }: { dict: SiteDictionary }) {
  const copy = dict.projects;
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const flagshipY = useTransform(scrollYProgress, [0, 1], [32, -26]);
  const slotY = useTransform(scrollYProgress, [0, 1], [52, -38]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="scroll-mt-24 px-5 py-36 sm:px-8 sm:py-48 lg:px-14"
    >
      <div className="mx-auto max-w-[1160px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={REVEAL_TRANSITION}
          className="flex items-center justify-between gap-4 pb-8"
        >
          <div className="sakura-pill inline-flex items-center rounded-full px-5 py-2">
            <h2 className="font-display sakura-title text-2xl font-medium sm:text-3xl">
              {copy.title}
            </h2>
          </div>

          <a
            href={SITE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="sakura-pill group inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium text-fg transition-colors hover:border-accent-border hover:text-accent"
          >
            <span>{copy.allOnGithub}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Real Flagship Repository Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={REVEAL_VIEWPORT}
            transition={REVEAL_TRANSITION}
            style={{ y: flagshipY }}
            className="will-change-transform lg:col-span-7"
          >
            <SakuraGlassCard className="flex h-full flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="tabular-mono inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-accent">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    {copy.repoStatus}
                  </span>
                  <span className="tabular-mono text-[11px] text-fg-muted">
                    {SITE.year}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <span className="sakura-pill flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-accent">
                    <SakuraMark className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-2xl font-medium text-fg sm:text-3xl">
                      {SITE.domain}
                    </h3>
                    <div className="tabular-mono truncate text-xs text-fg-muted">
                      {SITE.repoFullName}
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm text-fg-soft">{copy.repoDesc}</p>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <div className="flex flex-wrap gap-1.5">
                  {["Next.js", "Three.js", "Cloudflare"].map((tech) => (
                    <span
                      key={tech}
                      className="tabular-mono rounded-full border border-line bg-accent-soft px-2.5 py-0.5 text-[10px] text-fg-soft"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <a
                  href={SITE.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-medium text-cta-fg transition-colors hover:bg-cta-hover"
                >
                  <span>{copy.viewSource}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </SakuraGlassCard>
          </motion.div>

          {/* Quiet Extensible Slot for Future Projects */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ ...REVEAL_TRANSITION, delay: 0.08 }}
            style={{ y: slotY }}
            className="will-change-transform lg:col-span-5"
          >
            <div
              className="flex h-full min-h-[210px] flex-col items-center justify-center rounded-[24px] border border-dashed border-line-strong/70 p-6 backdrop-blur-md"
              style={{ backgroundColor: "var(--bg-panel-inner)" }}
            >
              <span className="tabular-mono text-xs tracking-[0.18em] text-fg-muted">
                {copy.upcomingLabel}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function AboutSection({ dict }: { dict: SiteDictionary }) {
  const copy = dict.about;
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const cardY = useTransform(scrollYProgress, [0, 1], [38, -28]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="scroll-mt-24 px-5 py-36 sm:px-8 sm:py-48 lg:px-14"
    >
      <div className="mx-auto flex max-w-[1160px] md:justify-end">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={REVEAL_TRANSITION}
          style={{ y: cardY }}
          className="w-full max-w-[520px] will-change-transform"
        >
          <SakuraGlassCard className="p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display sakura-title text-3xl font-medium">
                {copy.title}
              </h2>
              <SakuraMark className="h-4 w-4 text-accent" />
            </div>

            <dl className="mt-6 divide-y divide-line border-y border-line text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="tabular-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
                  {copy.labels.name}
                </dt>
                <dd className="text-fg">{SITE.name}</dd>
              </div>

              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="tabular-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
                  {copy.labels.domain}
                </dt>
                <dd className="tabular-mono text-fg">{SITE.domain}</dd>
              </div>

              <div className="flex items-center justify-between gap-4 py-3">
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

              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="tabular-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
                  {copy.labels.repo}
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
          </SakuraGlassCard>
        </motion.div>
      </div>
    </section>
  );
}
