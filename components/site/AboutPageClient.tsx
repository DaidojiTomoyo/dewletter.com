"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Moon,
  Sun,
  Wind,
} from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { MagneticButton } from "@/components/site/MagneticButton";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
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

export function AboutPageClient({ locale, dict }: AboutPageClientProps) {
  const router = useRouter();
  const { atmosphere, setAtmosphere, triggerBreeze } = useSiteExperience();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileNavHidden, setMobileNavHidden] = useState(false);
  const [copied, setCopied] = useState(false);

  const worksCount = useMemo(() => getAllWorks(dict).length, [dict]);
  const copy = dict.about;
  const currentYear = getCurrentYear();
  const isDawn = atmosphere === "dawn";

  const handleLocaleSwitch = useCallback(
    (target: Locale) => {
      if (target === locale) return;
      persistLocaleCookie(target);
      router.push(`/${target}/about`);
    },
    [locale, router]
  );

  const handleCopyDomain = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(SITE.domain);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let idleTimer: number | null = null;

    function updateFromScroll() {
      const currentY = window.scrollY;
      const scrolledNow = currentY > 24;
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
    <div className="relative flex min-h-dvh flex-col">
      <SiteHeader
        locale={locale}
        dict={dict}
        atmosphere={atmosphere}
        activeRoute="about"
        worksCount={worksCount}
        isScrolled={isScrolled}
        mobileNavHidden={mobileNavHidden}
        onAtmosphereToggle={setAtmosphere}
        onLocaleSwitch={handleLocaleSwitch}
      />

      <main className="flex flex-1 items-center px-5 pt-28 pb-24 sm:px-9 sm:pt-36 sm:pb-28 lg:px-14">
        <div className="mx-auto w-full max-w-[1240px]">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT COLUMN (5 cols): Open Sakura Space + Compact Atmosphere Pill */}
            <div className="flex items-end lg:col-span-5">
              <motion.div
                data-no-breeze
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.1, ease: LUXURY_EASE }}
                className="atelier-pill inline-flex items-center gap-1.5 rounded-full p-1.5"
              >
                <button
                  type="button"
                  onClick={() => setAtmosphere(isDawn ? "night" : "dawn")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:bg-accent-soft hover:text-accent"
                >
                  {isDawn ? (
                    <Moon className="h-3.5 w-3.5 text-accent" />
                  ) : (
                    <Sun className="h-3.5 w-3.5 text-gold" />
                  )}
                  <span>
                    {isDawn ? dict.topbar.nightLabel : dict.topbar.dawnLabel}
                  </span>
                </button>

                <span aria-hidden="true" className="h-3.5 w-px bg-line-strong" />

                <button
                  type="button"
                  onClick={() => triggerBreeze(0.28, 0.42)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-gold transition-colors hover:bg-gold-soft"
                >
                  <Wind className="h-3.5 w-3.5" />
                  <span>{copy.stirBreeze}</span>
                </button>
              </motion.div>
            </div>

            {/* RIGHT COLUMN (7 cols): Pure Factual Identity Card */}
            <motion.div
              data-no-breeze
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: LUXURY_EASE }}
              className="atelier-surface-strong rounded-[26px] p-6 sm:p-9 lg:col-span-7 lg:p-11"
            >
              <div className="flex items-center justify-between gap-4">
                <Link
                  href={`/${locale}`}
                  className="editorial-link group inline-flex items-center gap-2 text-xs tracking-[0.1em] text-fg-soft transition-colors hover:text-fg"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:-translate-x-1" />
                  <span>{copy.backHome}</span>
                </Link>

                <div className="tabular-mono flex items-center gap-2.5 text-[10px] tracking-[0.22em] text-gold uppercase">
                  <span>{copy.title}</span>
                  <span className="text-line-strong">/</span>
                  <span suppressHydrationWarning className="text-fg-muted">
                    {currentYear}
                  </span>
                </div>
              </div>

              <div className="mt-6 overflow-hidden py-1">
                <motion.h1
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.05,
                    ease: LUXURY_EASE,
                  }}
                  className="font-display sakura-title whitespace-nowrap text-[clamp(2.2rem,4.5vw,4rem)] leading-[1.04] font-medium tracking-[-0.025em]"
                >
                  {SITE.name}
                </motion.h1>
              </div>

              <dl className="mt-7 divide-y divide-line border-y border-line text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="tabular-mono text-[10px] tracking-[0.2em] text-fg-muted uppercase">
                    {copy.labels.name}
                  </dt>
                  <dd className="font-display text-lg font-medium text-fg sm:text-xl">
                    {SITE.name}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="tabular-mono text-[10px] tracking-[0.2em] text-fg-muted uppercase">
                    {copy.labels.domain}
                  </dt>
                  <dd className="flex items-center gap-2.5">
                    <span className="tabular-mono text-fg">{SITE.domain}</span>
                    <button
                      type="button"
                      onClick={handleCopyDomain}
                      title={copied ? copy.copied : copy.copyDomain}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-[10.5px] text-fg-muted transition-colors hover:border-accent-border hover:text-accent"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-gold" />
                          <span className="text-gold">{copy.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span className="hidden sm:inline">
                            {copy.copyDomain}
                          </span>
                        </>
                      )}
                    </button>
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="tabular-mono text-[10px] tracking-[0.2em] text-fg-muted uppercase">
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

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="tabular-mono text-[10px] tracking-[0.2em] text-fg-muted uppercase">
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
                      <ArrowUpRight className="h-3.5 w-3.5 text-gold" />
                    </a>
                  </dd>
                </div>

                <div className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                  <dt className="tabular-mono text-[10px] tracking-[0.2em] text-fg-muted uppercase">
                    {copy.labels.featured}
                  </dt>
                  <dd className="flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:justify-end">
                    <a
                      href={SITE.works.scenery.url}
                      target="_blank"
                      rel="noreferrer"
                      className="editorial-link tabular-mono inline-flex items-center gap-1 text-fg-soft transition-colors hover:text-jade"
                    >
                      <span>{SITE.works.scenery.domain}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-jade" />
                    </a>
                    <a
                      href={SITE.works.christmas.url}
                      target="_blank"
                      rel="noreferrer"
                      className="editorial-link tabular-mono inline-flex items-center gap-1 text-fg-soft transition-colors hover:text-gold"
                    >
                      <span>{SITE.works.christmas.domain}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-gold" />
                    </a>
                  </dd>
                </div>

                <div className="flex flex-col justify-between gap-2.5 py-3.5 sm:flex-row sm:items-center">
                  <dt className="tabular-mono text-[10px] tracking-[0.2em] text-fg-muted uppercase">
                    {copy.labels.stack}
                  </dt>
                  <dd className="flex flex-wrap gap-1.5 sm:justify-end">
                    {SITE.stack.map((item) => (
                      <span
                        key={item}
                        className="tabular-mono rounded-full border border-line bg-stage/40 px-2.5 py-0.5 text-[10.5px] text-fg-soft"
                      >
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <MagneticButton strength={0.18}>
                  <Link
                    href={`/${locale}/projects`}
                    className="group inline-flex items-center gap-2.5 rounded-full bg-cta px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-cta-fg transition-colors hover:bg-cta-hover sm:text-[13px]"
                  >
                    <span>{copy.exploreWorks}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                </MagneticButton>

                <a
                  href={SITE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="atelier-pill group inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium tracking-[0.06em] text-fg transition-colors hover:border-gold-border hover:text-gold"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <SiteFooter
        locale={locale}
        dict={dict}
        atmosphere={atmosphere}
        onAtmosphereToggle={setAtmosphere}
        onLocaleSwitch={handleLocaleSwitch}
      />
    </div>
  );
}
