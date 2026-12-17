"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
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

/**
 * Scroll-scrubbed centered narrow-column bio paragraph (shutabug .about-hero-line mechanic):
 * Scrubs opacity 0.14 -> 1.0 as it rises from bottom into mid-screen,
 * then gently fades 1.0 -> 0.22 as it scrolls up past 32% viewport height!
 */
function ScrubbedBioParagraph({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.96", "end 0.24"],
  });

  const opacity = useTransform(
    scrollYProgress,
    [0, 0.28, 0.72, 1],
    [0.14, 1, 1, 0.2]
  );

  return (
    <motion.p
      ref={ref}
      style={{ opacity }}
      className="voice-serif text-center text-[max(15px,calc(18.5*var(--u)))] leading-[1.36] text-ink"
    >
      {text}
    </motion.p>
  );
}

/** Flanking architectural corner-cut bracket SVG matching shutabug .cHHdOa_cut */
function FlankingBracketSvg({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 30 54"
      fill="none"
      aria-hidden="true"
      className={`h-13 w-7 shrink-0 text-line-strong ${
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
  const { theme } = useSiteExperience();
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

  // Fade out the sticky 3-slot display words once user scrolls deep into the lower sections
  const heroWrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroWrapRef,
    offset: ["start start", "end start"],
  });
  const namesOpacity = useTransform(heroProgress, [0, 0.52, 0.82], [1, 1, 0]);

  const marqueeItems = [...SITE.stack, ...SITE.stack];

  return (
    <div className="relative min-h-dvh bg-bg text-ink">
      {/* Sticky Crimson Toon + Ink-Carved 3D Bust Backdrop */}
      <InfoSculpture3D theme={theme} />

      <SiteHeader locale={locale} dict={dict} activeRoute="about" />

      <main className="relative z-10">
        {/* ====================================================================
            HERO + SCROLL-SCRUBBED CENTERED BIO COLUMN (Exact shutabug /info layout!)
            - Sticky 3-slot scattered display typography:
              Slot 0 (“DEWLETTER”) centered at top: 16.8vh
              Slot 1 (DAIDOJI) left at top: 35.7vh
              Slot 2 (TOMOYO) right at top: 35.7vh
            - Bio column starts at padding-top: 78vh so paragraph 1 peeks cleanly
              at the bottom of the first viewport over the carved bust base!
           ==================================================================== */}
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
              className="voice-display absolute top-[16.8vh] left-1/2 -translate-x-1/2 text-[max(2.6rem,calc(114*var(--u)))] leading-none whitespace-nowrap text-ink"
            >
              {SITE.moniker}
            </motion.div>

            {/* Slot 1: Left (DAIDOJI) */}
            <motion.h1
              initial={{ opacity: 0, y: "38%", filter: "blur(12px)" }}
              animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
              transition={{ duration: 1.1, delay: 0.13, ease: POWER3_OUT }}
              className="voice-display absolute top-[35.7vh] left-[max(var(--edge),calc(50%-625*var(--u)))] text-[max(2.5rem,calc(114*var(--u)))] leading-none text-ink"
            >
              {SITE.firstName}
            </motion.h1>

            {/* Slot 2: Right (TOMOYO) */}
            <motion.div
              initial={{ opacity: 0, y: "38%", filter: "blur(12px)" }}
              animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
              transition={{ duration: 1.1, delay: 0.26, ease: POWER3_OUT }}
              className="voice-display absolute top-[35.7vh] right-[max(var(--edge),calc(50%-535*var(--u)))] text-[max(2.5rem,calc(114*var(--u)))] leading-none text-ink"
            >
              {SITE.lastName}
            </motion.div>
          </motion.div>

          {/* Centered 480px Narrow Editorial Bio Column overlapping the sticky 100vh stage */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.0, delay: 0.35 }}
            className="relative z-20 -mt-[100dvh] mx-auto w-[min(88vw,calc(540*var(--u)))] pt-[78dvh] pb-[24dvh]"
          >
            <div className="space-y-6">
              {copy.bioParagraphs.map((paragraph, idx) => (
                <ScrubbedBioParagraph key={idx} text={paragraph} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* ====================================================================
            DIRECTORY & LINKS (Centered 540*u Column, matching Selected Interviews)
           ==================================================================== */}
        <section className="mx-auto w-[min(90vw,calc(580*var(--u)))] py-14">
          <h2 className="voice-serif text-center text-[19px] text-dim italic">
            {copy.specsHeading}
          </h2>

          <ul className="mt-7 divide-y divide-line border-y border-line">
            <li className="flex items-center justify-between gap-4 py-3.5">
              <span className="voice-serif text-[16px] text-dim">
                {copy.labels.domain}
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={SITE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="voice-serif text-[16px] text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
                >
                  {SITE.domain}
                </a>
                <button
                  type="button"
                  onClick={handleCopyDomain}
                  className="voice-chrome inline-flex cursor-pointer items-center gap-1 text-[10px] text-dim transition-colors hover:text-ink"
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

            <li className="flex items-center justify-between gap-4 py-3.5">
              <span className="voice-serif text-[16px] text-dim">
                {copy.labels.scenery}
              </span>
              <a
                href={SITE.works.scenery.url}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-serif inline-flex items-center gap-1 text-[16px] text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
              >
                <span>{SITE.works.scenery.domain}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-dim" />
              </a>
            </li>

            <li className="flex items-center justify-between gap-4 py-3.5">
              <span className="voice-serif text-[16px] text-dim">
                {copy.labels.christmas}
              </span>
              <a
                href={SITE.works.christmas.url}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-serif inline-flex items-center gap-1 text-[16px] text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
              >
                <span>{SITE.works.christmas.domain}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-dim" />
              </a>
            </li>

            <li className="flex items-center justify-between gap-4 py-3.5">
              <span className="voice-serif text-[16px] text-dim">
                {copy.labels.github}
              </span>
              <a
                href={SITE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-serif inline-flex items-center gap-1 text-[16px] text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
              >
                <span>@{SITE.githubHandle}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-dim" />
              </a>
            </li>

            <li className="flex items-center justify-between gap-4 py-3.5">
              <span className="voice-serif text-[16px] text-dim">
                {copy.labels.source}
              </span>
              <a
                href={SITE.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-serif inline-flex items-center gap-1 text-[16px] text-ink underline decoration-line-strong underline-offset-4 hover:opacity-70"
              >
                <span>{SITE.repoFullName}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-dim" />
              </a>
            </li>
          </ul>
        </section>

        {/* ====================================================================
            FLANKING CORNER-BRACKETED DUAL-REEL MEDIUMS MARQUEE (shutabug .cHHdOa_clients)
           ==================================================================== */}
        <section className="mx-auto w-[min(90vw,calc(540*var(--u)))] py-14">
          <h2 className="voice-serif text-center text-[19px] text-dim italic">
            {copy.mediumsHeading}
          </h2>

          <div className="mt-6 flex items-center gap-3">
            <FlankingBracketSvg />

            <div
              style={{
                maskImage:
                  "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
                WebkitMaskImage:
                  "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
              }}
              className="flex-1 space-y-2.5 overflow-hidden py-1"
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

        {/* ====================================================================
            SELECTED PROJECTS — 106PX DISPLAY HEADER + 3D ELLIPTICAL RING CAROUSEL
           ==================================================================== */}
        <section className="pt-20 pb-16 sm:pt-28">
          <h2 className="voice-display px-[var(--edge)] text-center text-[max(2.6rem,calc(116*var(--u)))] leading-[0.92] text-ink">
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

        {/* ====================================================================
            BLUR-RISE CLOSING MONOGRAPH CTA
           ==================================================================== */}
        <motion.section
          initial={{ opacity: 0, y: 28, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.85, ease: POWER3_OUT }}
          className="mx-auto max-w-[640px] px-[var(--edge)] pt-10 pb-28 text-center"
        >
          <a
            href={SITE.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="voice-display inline-block text-[clamp(2rem,4.5vw,3.4rem)] text-ink underline decoration-line underline-offset-8 transition-opacity hover:opacity-70"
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
