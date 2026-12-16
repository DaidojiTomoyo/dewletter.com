"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SakuraStage3D } from "@/components/scene/SakuraStage3D";
import { SakuraForegroundPetals } from "@/components/scene/SakuraForegroundPetals";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { MagneticButton } from "@/components/site/MagneticButton";
import { useAtmosphere } from "@/components/site/useAtmosphere";
import {
  persistLocaleCookie,
  type Locale,
  type SiteDictionary,
} from "@/lib/i18n";
import { getCurrentYear, SITE } from "@/lib/site";
import { getAllWorks } from "@/lib/works";

interface AboutPageClientProps {
  locale: Locale;
  dict: SiteDictionary;
}

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Dedicated standalone `/[lang]/about` page — ensures all 3 top-bar navigation
 * items (`Home`, `Projects`, `About`) are pure, unambiguous standalone routes.
 * Grounded strictly in verified real identity & links with zero filler copy.
 */
export function AboutPageClient({ locale, dict }: AboutPageClientProps) {
  const router = useRouter();
  const { atmosphere, handleAtmosphereToggle } = useAtmosphere();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileNavHidden, setMobileNavHidden] = useState(false);

  const progressRef = useRef<number>(0.9);
  const worksCount = useMemo(() => getAllWorks(dict).length, [dict]);
  const copy = dict.about;
  const currentYear = getCurrentYear();

  const handleLocaleSwitch = useCallback(
    (target: Locale) => {
      if (target === locale) return;
      persistLocaleCookie(target);
      router.push(`/${target}/about`);
    },
    [locale, router]
  );

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let idleTimer: number | null = null;

    function updateFromScroll() {
      const currentY = window.scrollY;
      const scrolledNow = currentY > 8;
      setIsScrolled((prev) => (prev === scrolledNow ? prev : scrolledNow));

      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
      if (currentY <= 40 || currentY < lastScrollY - 4) {
        setMobileNavHidden(false);
      } else if (currentY > lastScrollY + 6 && currentY > 72) {
        setMobileNavHidden(true);
        idleTimer = window.setTimeout(() => {
          setMobileNavHidden(false);
        }, 720);
      }
      lastScrollY = currentY;
    }

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    return () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
      window.removeEventListener("scroll", updateFromScroll);
    };
  }, []);

  return (
    <div className="relative flex min-h-dvh flex-col bg-stage text-fg transition-colors duration-500">
      {/* Ambient Full-Bloom Sakura Stage + Soft Silk Petals */}
      <SakuraStage3D progressRef={progressRef} atmosphere={atmosphere} />
      <SakuraForegroundPetals
        progressRef={progressRef}
        atmosphere={atmosphere}
      />

      {/* Atmospheric Vignette & Silk Grain */}
      <div
        aria-hidden="true"
        className="sakura-vignette pointer-events-none fixed inset-0 z-10"
      />
      <div
        aria-hidden="true"
        className="silk-grain pointer-events-none fixed inset-0 z-10"
      />

      {/* Pure Page Navigation Header */}
      <SiteHeader
        locale={locale}
        dict={dict}
        atmosphere={atmosphere}
        activeRoute="about"
        worksCount={worksCount}
        isScrolled={isScrolled}
        mobileNavHidden={mobileNavHidden}
        onAtmosphereToggle={handleAtmosphereToggle}
        onLocaleSwitch={handleLocaleSwitch}
      />

      <div className="relative z-20 flex flex-1 flex-col">
        <main className="flex flex-1 items-center px-5 pt-32 pb-28 sm:px-9 sm:pt-40 sm:pb-32 lg:px-14">
          <div className="mx-auto w-full max-w-[1280px]">
            {/* Right-aligned editorial spread lets the full-bloom cherry tree breathe cleanly on the left */}
            <div className="relative ml-auto w-full lg:w-[56%] lg:max-w-[660px]">
              <div
                aria-hidden="true"
                className="editorial-scrim pointer-events-none absolute -inset-x-12 -inset-y-12 -z-10"
              />

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: LUXURY_EASE }}
                className="flex items-center justify-between gap-4"
              >
                <Link
                  href={`/${locale}`}
                  className="editorial-link group inline-flex items-center gap-2 text-xs tracking-[0.12em] text-fg-soft transition-colors hover:text-fg"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:-translate-x-1" />
                  <span>{copy.backHome}</span>
                </Link>

                <div className="tabular-mono flex items-center gap-3 text-[10.5px] tracking-[0.22em] text-accent uppercase">
                  <span>{copy.title}</span>
                  <span className="h-px w-8 bg-accent/45" />
                  <span suppressHydrationWarning className="text-fg-muted">
                    {currentYear}
                  </span>
                </div>
              </motion.div>

              <div className="mt-6 overflow-hidden py-1">
                <motion.h1
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.06,
                    ease: LUXURY_EASE,
                  }}
                  className="font-display sakura-title sakura-title-drop whitespace-nowrap text-[clamp(2.35rem,4.6vw,4.35rem)] leading-[1.04] font-medium tracking-[-0.025em]"
                >
                  {SITE.name}
                </motion.h1>
              </div>

              {/* Architectural Hairline Identity Ledger */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.75,
                  delay: 0.14,
                  ease: LUXURY_EASE,
                }}
                className="editorial-band-veil mt-8"
              >
                <dl className="divide-y divide-line border-y border-line px-4 text-xs sm:px-6 sm:text-sm">
                  <div className="flex items-center justify-between gap-4 py-4">
                    <dt className="tabular-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-muted">
                      {copy.labels.name}
                    </dt>
                    <dd className="kinetic-text-glow font-display text-xl text-fg">
                      {SITE.name}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4">
                    <dt className="tabular-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-muted">
                      {copy.labels.domain}
                    </dt>
                    <dd className="tabular-mono kinetic-text-glow text-fg">
                      {SITE.domain}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4">
                    <dt className="tabular-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-muted">
                      {copy.labels.github}
                    </dt>
                    <dd>
                      <a
                        href={SITE.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="editorial-link tabular-mono inline-flex items-center gap-1 text-accent"
                      >
                        <span>@{SITE.githubHandle}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4">
                    <dt className="tabular-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-muted">
                      {copy.labels.repo}
                    </dt>
                    <dd>
                      <a
                        href={SITE.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="editorial-link tabular-mono inline-flex items-center gap-1 text-fg-soft transition-colors hover:text-fg"
                      >
                        <span>{SITE.repoFullName}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4">
                    <dt className="tabular-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-muted">
                      {copy.labels.featured}
                    </dt>
                    <dd>
                      <a
                        href={SITE.works.christmas.url}
                        target="_blank"
                        rel="noreferrer"
                        className="editorial-link tabular-mono inline-flex items-center gap-1 text-fg-soft transition-colors hover:text-accent"
                      >
                        <span>{SITE.works.christmas.domain}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4">
                    <dt className="tabular-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-muted">
                      {copy.labels.stack}
                    </dt>
                    <dd className="tabular-mono text-right text-xs tracking-[0.1em] text-fg-soft">
                      Next.js / Three.js / WebGL / Cloudflare
                    </dd>
                  </div>
                </dl>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.22,
                  ease: LUXURY_EASE,
                }}
                className="mt-8 flex flex-wrap items-center gap-6"
              >
                <MagneticButton strength={0.2}>
                  <Link
                    href={`/${locale}/projects`}
                    className="group inline-flex items-center gap-3 text-sm font-medium text-fg transition-colors hover:text-accent"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cta text-cta-fg transition-transform duration-300 group-hover:scale-105 group-hover:bg-cta-hover">
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                    <span className="editorial-link tracking-[0.06em]">
                      {copy.exploreWorks}
                    </span>
                  </Link>
                </MagneticButton>

                <span aria-hidden="true" className="h-4 w-px bg-line-strong" />

                <MagneticButton strength={0.18}>
                  <a
                    href={SITE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-link group inline-flex items-center gap-1.5 text-sm font-medium text-fg-soft transition-colors hover:text-fg"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-4 w-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </MagneticButton>
              </motion.div>
            </div>
          </div>
        </main>

        <SiteFooter
          locale={locale}
          dict={dict}
          atmosphere={atmosphere}
          onAtmosphereToggle={handleAtmosphereToggle}
          onLocaleSwitch={handleLocaleSwitch}
        />
      </div>
    </div>
  );
}
