"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SakuraStage3D } from "@/components/scene/SakuraStage3D";
import { SakuraForegroundPetals } from "@/components/scene/SakuraForegroundPetals";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { KineticIndexShowcase } from "@/components/site/projects/KineticIndexShowcase";
import { useAtmosphere } from "@/components/site/useAtmosphere";
import {
  persistLocaleCookie,
  type Locale,
  type SiteDictionary,
  type WorkCategory,
} from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { getAllWorks } from "@/lib/works";

interface ProjectsArchivePageProps {
  locale: Locale;
  dict: SiteDictionary;
}

type FilterKey = "all" | WorkCategory;
const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

export function ProjectsArchivePage({
  locale,
  dict,
}: ProjectsArchivePageProps) {
  const router = useRouter();
  const { atmosphere, handleAtmosphereToggle } = useAtmosphere();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileNavHidden, setMobileNavHidden] = useState(false);

  const progressRef = useRef<number>(0.84);

  const allWorks = useMemo(() => getAllWorks(dict), [dict]);
  const copy = dict.projects;

  const filterTabs = useMemo(() => {
    const categories: WorkCategory[] = ["interactive", "web"];
    return [
      { id: "all" as const, label: copy.filterAll, count: allWorks.length },
      ...categories.map((cat) => ({
        id: cat,
        label: copy.filters[cat],
        count: allWorks.filter((w) => w.category === cat).length,
      })),
    ];
  }, [allWorks, copy.filterAll, copy.filters]);

  const filteredWorks = useMemo(
    () =>
      filter === "all"
        ? allWorks
        : allWorks.filter((work) => work.category === filter),
    [allWorks, filter]
  );

  const handleLocaleSwitch = useCallback(
    (target: Locale) => {
      if (target === locale) return;
      persistLocaleCookie(target);
      router.push(`/${target}/projects`);
    },
    [locale, router]
  );

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let idleTimer: number | null = null;

    function updateFromScroll() {
      const currentY = window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - vh
      );
      const docRatio = Math.max(0, Math.min(1, currentY / maxScroll));
      progressRef.current = 0.82 + docRatio * 0.14;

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
    window.addEventListener("resize", updateFromScroll, { passive: true });
    return () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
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
        activeRoute="projects"
        worksCount={allWorks.length}
        isScrolled={isScrolled}
        mobileNavHidden={mobileNavHidden}
        onAtmosphereToggle={handleAtmosphereToggle}
        onLocaleSwitch={handleLocaleSwitch}
      />

      {/* Dedicated All Works Editorial Content */}
      <div className="relative z-20 flex flex-1 flex-col">
        <main className="flex-1 px-5 pt-32 pb-28 sm:px-9 sm:pt-44 sm:pb-36 lg:px-14">
          <div className="mx-auto max-w-[1220px]">
            {/* Back Link + Monumental Masked Title + Architectural Underline Filter Bar */}
            <div className="pb-12 sm:pb-16">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: LUXURY_EASE }}
              >
                <Link
                  href={`/${locale}`}
                  className="editorial-link group inline-flex items-center gap-2 text-xs tracking-[0.12em] text-fg-soft transition-colors hover:text-fg"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:-translate-x-1" />
                  <span>{copy.backHome}</span>
                </Link>
              </motion.div>

              <div className="relative mt-7 flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
                <div className="relative flex items-baseline gap-4">
                  <div
                    aria-hidden="true"
                    className="editorial-scrim pointer-events-none absolute -inset-x-12 -inset-y-8 -z-10"
                  />
                  <div className="overflow-hidden py-1">
                    <motion.h1
                      initial={{ y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{
                        duration: 0.85,
                        delay: 0.05,
                        ease: LUXURY_EASE,
                      }}
                      className="font-display sakura-title sakura-title-drop text-5xl font-medium tracking-[-0.025em] sm:text-6xl lg:text-[72px]"
                    >
                      {copy.archiveTitle}
                    </motion.h1>
                  </div>
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="tabular-mono kinetic-text-glow text-sm font-medium tracking-[0.18em] text-accent sm:text-base"
                  >
                    ({String(filteredWorks.length).padStart(2, "0")})
                  </motion.span>
                </div>

                {/* Minimal Architectural Underline Filter Tabs */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.12, ease: LUXURY_EASE }}
                  role="tablist"
                  aria-label="Filter projects"
                  className="inline-flex flex-wrap items-center gap-6 self-start border-b border-line pb-2 sm:gap-8 md:self-auto"
                >
                  {filterTabs.map((tab) => {
                    const selected = filter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setFilter(tab.id)}
                        className={`relative inline-flex cursor-pointer items-baseline gap-1.5 pb-1 text-xs tracking-[0.08em] transition-colors sm:text-[13px] ${
                          selected
                            ? "font-medium text-fg"
                            : "text-fg-muted hover:text-fg-soft"
                        }`}
                      >
                        <span className="kinetic-text-glow">{tab.label}</span>
                        <span className="tabular-mono text-[10px] text-accent/85">
                          {String(tab.count).padStart(2, "0")}
                        </span>
                        {selected ? (
                          <motion.span
                            layoutId="archive-filter-underline"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 32,
                            }}
                            className="absolute inset-x-0 -bottom-[9px] h-[1.5px] bg-accent"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </motion.div>
              </div>
            </div>

            {/* Unboxed Filmstrip Editorial Directory */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.14,
                ease: LUXURY_EASE,
              }}
            >
              <KineticIndexShowcase dict={dict} works={filteredWorks} />
            </motion.div>

            {/* Quiet Understated GitHub Editorial Link */}
            <div className="mt-10 flex justify-end">
              <a
                href={SITE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="editorial-link kinetic-text-glow group inline-flex items-center gap-1.5 text-xs tracking-[0.08em] text-fg-soft transition-colors hover:text-fg"
              >
                <span>{copy.moreOnGithub}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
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
