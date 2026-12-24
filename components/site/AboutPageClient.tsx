"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Check, Copy, QrCode } from "lucide-react";
import { InfoSculpture3D } from "@/components/scene/InfoSculpture3D";
import { ProjectsRingCarousel3D } from "@/components/scene/ProjectsRingCarousel3D";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArtworkInspectorModal } from "@/components/site/projects/ArtworkInspectorModal";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
import type { Locale, SiteDictionary } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { getAllPlates, type ExhibitionPlate } from "@/lib/works";

interface AboutPageClientProps {
  locale: Locale;
  dict: SiteDictionary;
}

const POWER3_OUT = [0.22, 1, 0.36, 1] as const;

function ScrubbedBioParagraph({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.96", "end 0.24"],
  });

  const opacity = useTransform(
    scrollYProgress,
    [0, 0.26, 0.74, 1],
    [0.18, 1, 1, 0.22]
  );

  return (
    <motion.p
      ref={ref}
      style={{ opacity }}
      className="voice-serif text-center text-[clamp(16px,2.2vw,18.5px)] leading-[1.48] text-balance text-ink"
    >
      {text}
    </motion.p>
  );
}

function FlankingBracketSvg({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 30 54"
      fill="none"
      aria-hidden="true"
      className={`h-12 w-6 shrink-0 text-line-strong sm:h-13 sm:w-7${
        mirrored ? " -scale-x-100" : ""
      }`}
    >
      <path
        d="M28 1H9L1 9V45L9 53H28"
        stroke="currentColor"
        strokeWidth="1.15"
      />
    </svg>
  );
}

export function AboutPageClient({ locale, dict }: AboutPageClientProps) {
  const { theme, openWechat } = useSiteExperience();
  const [copied, setCopied] = useState(false);
  const [inspectedPlate, setInspectedPlate] = useState<ExhibitionPlate | null>(
    null
  );

  const plates = useMemo(() => getAllPlates(dict), [dict]);
  const copy = dict.about;

  const handleCopyDomain = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(SITE.domain);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  const heroWrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroWrapRef,
    offset: ["start start", "end start"],
  });
  const namesOpacity = useTransform(heroProgress, [0, 0.5, 0.8], [1, 1, 0]);

  const marqueeItems = [...SITE.stack, ...SITE.stack];

  return (
    <div className="relative min-h-dvh bg-bg text-ink">
      {/* Sticky Crimson Toon + Ink-Carved 3D Bust Backdrop */}
      <InfoSculpture3D theme={theme} />

      <SiteHeader locale={locale} dict={dict} activeRoute="about" />

      <main className="relative z-10">
        {/* HERO + SCROLL-SCRUBBED CENTERED BIO COLUMN */}
        <div ref={heroWrapRef} className="relative">
          {/* Sticky 3-Slot Scattered Display Name Layer */}
          <motion.div
            style={{ opacity: namesOpacity }}
            className="pointer-events-none sticky top-0 z-10 h-dvh w-full overflow-hidden"
          >
            {/* Slot 0: Top Center (“DEWLETTER”) */}
            <motion.div
              initial={{ opacity: 0, y: "38%", filter: "blur(12px)" }}
              animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
              transition={{ duration: 1.1, ease: POWER3_OUT }}
              className="voice-display absolute top-[15.5vh] left-1/2 -translate-x-1/2 text-[clamp(2.35rem,9.5vw,7.15rem)] leading-none whitespace-nowrap text-ink sm:top-[16.8vh] sm:text-[max(2.6rem,calc(114*var(--u)))]"
            >
              {SITE.moniker}
            </motion.div>

            {/* Slot 1: Left (DAIDOJI) — staggered slightly higher on portrait mobile, aligned at 35.7vh on sm+ */}
            <motion.h1
              initial={{ opacity: 0, y: "38%", filter: "blur(12px)" }}
              animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
              transition={{ duration: 1.1, delay: 0.13, ease: POWER3_OUT }}
              className="voice-display absolute top-[31vh] left-[var(--edge)] text-[clamp(2.25rem,9vw,7.15rem)] leading-none text-ink sm:top-[35.7vh] sm:left-[max(var(--edge),calc(50%-625*var(--u)))] sm:text-[max(2.5rem,calc(114*var(--u)))]"
            >
              {SITE.firstName}
            </motion.h1>

            {/* Slot 2: Right (TOMOYO) */}
            <motion.div
              initial={{ opacity: 0, y: "38%", filter: "blur(12px)" }}
              animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
              transition={{ duration: 1.1, delay: 0.26, ease: POWER3_OUT }}
              className="voice-display absolute top-[40vh] right-[var(--edge)] text-[clamp(2.25rem,9vw,7.15rem)] leading-none text-ink sm:top-[35.7vh] sm:right-[max(var(--edge),calc(50%-535*var(--u)))] sm:text-[max(2.5rem,calc(114*var(--u)))]"
            >
              {SITE.lastName}
            </motion.div>
          </motion.div>

          {/* Centered 540px Editorial Bio Column (expands cleanly to full padded width on mobile!) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.0, delay: 0.35 }}
            className="relative z-20 -mt-[100dvh] mx-auto w-full max-w-[36rem] px-[var(--edge)] pt-[74dvh] pb-[20dvh] sm:pt-[78dvh] sm:pb-[24dvh]"
          >
            <div className="space-y-6">
              {copy.bioParagraphs.map((paragraph, idx) => (
                <ScrubbedBioParagraph key={idx} text={paragraph} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* DIRECTORY & LINKS (Full padded width up to 580px — zero overflow on 360px/390px!) */}
        <section className="mx-auto w-full max-w-[38rem] px-[var(--edge)] py-12 sm:py-14">
          <h2 className="voice-serif text-center text-[19px] text-dim italic">
            {copy.specsHeading}
          </h2>

          <ul className="mt-7 divide-y divide-line border-y border-line">
            <li className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="voice-serif text-[15.5px] text-dim sm:text-[16px]">
                {copy.labels.domain}
              </span>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <a
                  href={SITE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="voice-serif inline-flex min-h-9 items-center text-[16px] text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
                >
                  {SITE.domain}
                </a>
                <button
                  type="button"
                  onClick={handleCopyDomain}
                  className="voice-chrome inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[2px] border border-line px-2.5 text-[10px] text-dim transition-colors hover:border-ink hover:text-ink"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-live" />
                      <span>{copy.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>{copy.copy}</span>
                    </>
                  )}
                </button>
              </div>
            </li>

            <li className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="voice-serif text-[15.5px] text-dim sm:text-[16px]">
                {copy.labels.wechat}
              </span>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <button
                  type="button"
                  onClick={openWechat}
                  className="voice-serif inline-flex min-h-9 cursor-pointer items-center text-[16px] text-ink underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
                >
                  {SITE.wechat.name}
                </button>
                <button
                  type="button"
                  onClick={openWechat}
                  className="voice-chrome inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[2px] border border-line px-2.5 text-[10px] text-dim transition-colors hover:border-ink hover:text-ink"
                >
                  <QrCode className="h-3 w-3" />
                  <span>{dict.wechat.qrBadge}</span>
                </button>
              </div>
            </li>

            <li className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="voice-serif text-[15.5px] text-dim sm:text-[16px]">
                {copy.labels.scenery}
              </span>
              <a
                href={SITE.works.scenery.url}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-serif inline-flex min-h-9 w-fit items-center gap-1 text-[16px] text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
              >
                <span>{SITE.works.scenery.domain}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-dim" />
              </a>
            </li>

            <li className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="voice-serif text-[15.5px] text-dim sm:text-[16px]">
                {copy.labels.christmas}
              </span>
              <a
                href={SITE.works.christmas.url}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-serif inline-flex min-h-9 w-fit items-center gap-1 text-[16px] text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
              >
                <span>{SITE.works.christmas.domain}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-dim" />
              </a>
            </li>

            <li className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="voice-serif text-[15.5px] text-dim sm:text-[16px]">
                {copy.labels.github}
              </span>
              <a
                href={SITE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-serif inline-flex min-h-9 w-fit items-center gap-1 text-[16px] text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
              >
                <span>@{SITE.githubHandle}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-dim" />
              </a>
            </li>

            <li className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="voice-serif text-[15.5px] text-dim sm:text-[16px]">
                {copy.labels.source}
              </span>
              <a
                href={SITE.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-serif inline-flex min-h-9 max-w-full items-center gap-1 text-[16px] break-all text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
              >
                <span>{SITE.repoFullName}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-dim" />
              </a>
            </li>
          </ul>
        </section>

        {/* FLANKING CORNER-BRACKETED DUAL-REEL MEDIUMS MARQUEE */}
        <section className="mx-auto w-full max-w-[36rem] px-[var(--edge)] py-12 sm:py-14">
          <h2 className="voice-serif text-center text-[19px] text-dim italic">
            {copy.mediumsHeading}
          </h2>

          <div className="mt-6 flex items-center gap-2.5 sm:gap-3">
            <FlankingBracketSvg />

            <div
              style={{
                maskImage:
                  "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
                WebkitMaskImage:
                  "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
              }}
              className="min-w-0 flex-1 space-y-2.5 overflow-hidden py-1"
            >
              <div className="marquee-track-left flex w-max items-center gap-9">
                {marqueeItems.map((item, i) => (
                  <span
                    key={`m1-${i}`}
                    className="voice-display text-[17px] tracking-[0.04em] text-ink/90"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="marquee-track-right flex w-max items-center gap-9">
                {marqueeItems.map((item, i) => (
                  <span
                    key={`m2-${i}`}
                    className="voice-chrome text-[10.5px] text-dim"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <FlankingBracketSvg mirrored />
          </div>
        </section>

        {/* SELECTED PROJECTS — DISPLAY HEADER + 3D ELLIPTICAL RING CAROUSEL */}
        <section className="pt-16 pb-14 sm:pt-28 sm:pb-16">
          <h2 className="voice-display px-[var(--edge)] text-center text-[clamp(2.35rem,9vw,7.25rem)] leading-[0.92] text-ink sm:text-[max(2.6rem,calc(116*var(--u)))]">
            {copy.projectsHeading}
          </h2>

          <div className="mt-4">
            <ProjectsRingCarousel3D
              plates={plates}
              hintText={copy.ringHint}
              onSelectPlate={(p) => setInspectedPlate(p)}
            />
          </div>
        </section>

        {/* CLOSING MONOGRAPH CTA */}
        <motion.section
          initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.7, ease: POWER3_OUT }}
          className="mx-auto max-w-[640px] px-[var(--edge)] pt-6 pb-20 text-center sm:pt-10 sm:pb-28"
        >
          <a
            href={SITE.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="voice-display inline-flex min-h-11 items-center text-[clamp(1.85rem,6vw,3.4rem)] text-ink underline decoration-line underline-offset-8 transition-opacity hover:opacity-70"
          >
            {SITE.domain.toUpperCase()}
          </a>
        </motion.section>
      </main>

      <SiteFooter locale={locale} dict={dict} />

      <ArtworkInspectorModal
        plate={inspectedPlate}
        totalPlates={plates.length}
        dict={dict}
        onClose={() => setInspectedPlate(null)}
      />
    </div>
  );
}
