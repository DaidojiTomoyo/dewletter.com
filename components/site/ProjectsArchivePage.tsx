"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, LayoutGrid, List } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import {
  KineticIndexShowcase,
  type ArchiveViewMode,
} from "@/components/site/projects/KineticIndexShowcase";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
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
  const { atmosphere, setAtmosphere } = useSiteExperience();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [viewMode, setViewMode] = useState<ArchiveViewMode>("index");
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileNavHidden, setMobileNavHidden] = useState(false);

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
        activeRoute="projects"
        worksCount={allWorks.length}
        isScrolled={isScrolled}
        mobileNavHidden={mobileNavHidden}
        onAtmosphereToggle={setAtmosphere}
        onLocaleSwitch={handleLocaleSwitch}
      />

      <main className="flex-1 px-5 pt-28 pb-24 sm:px-9 sm:pt-36 sm:pb-32 lg:px-14">
        <div className="mx-auto max-w-[1240px]">
          {/* Masthead */}
          <div className="relative pb-10 sm:pb-12">
            <div
              aria-hidden="true"
              className="editorial-calm-veil pointer-events-none absolute -inset-x-10 -inset-y-6 -z-10"
            />

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: LUXURY_EASE }}
            >
              <Link
                href={`/${locale}`}
                className="editorial-link group inline-flex items-center gap-2 text-xs tracking-[0.1em] text-fg-soft transition-colors hover:text-fg"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:-translate-x-1" />
                <span>{copy.backHome}</span>
              </Link>
            </motion.div>

            <div className="mt-6 flex flex-col justify-between gap-7 border-b border-line pb-7 md:flex-row md:items-end">
              <div className="flex items-baseline gap-4">
                <div className="overflow-hidden py-1">
                  <motion.h1
                    initial={{ y: "105%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.8,
                      delay: 0.04,
                      ease: LUXURY_EASE,
                    }}
                    className="font-display sakura-title text-4xl font-medium tracking-[-0.025em] sm:text-6xl lg:text-[64px]"
                  >
                    {copy.archiveTitle}
                  </motion.h1>
                </div>
                <span className="font-accent text-2xl italic text-gold sm:text-3xl">
                  ({String(filteredWorks.length).padStart(2, "0")})
                </span>
              </div>

              {/* Filter Tabs + View Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-4 md:justify-end">
                <div
                  role="tablist"
                  aria-label="Filter projects"
                  data-no-breeze
                  className="inline-flex flex-wrap items-center gap-5 sm:gap-6"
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
                        className={`relative inline-flex cursor-pointer items-baseline gap-1.5 pb-1.5 text-xs tracking-[0.06em] transition-colors sm:text-[13px] ${
                          selected
                            ? "font-medium text-fg"
                            : "text-fg-muted hover:text-fg-soft"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className="font-accent text-xs italic text-gold">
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
                            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-accent"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {/* Desktop View Switcher */}
                <div
                  role="group"
                  aria-label="View mode"
                  data-no-breeze
                  className="atelier-pill hidden items-center rounded-full p-0.5 text-[11px] sm:inline-flex"
                >
                  <button
                    type="button"
                    aria-pressed={viewMode === "index"}
                    onClick={() => setViewMode("index")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 transition-colors ${
                      viewMode === "index"
                        ? "bg-cta font-medium text-cta-fg"
                        : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    <span>{copy.viewIndex}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === "gallery"}
                    onClick={() => setViewMode("gallery")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 transition-colors ${
                      viewMode === "gallery"
                        ? "bg-cta font-medium text-cta-fg"
                        : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>{copy.viewGallery}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <KineticIndexShowcase
            dict={dict}
            works={filteredWorks}
            viewMode={viewMode}
          />

          <div className="mt-10 flex justify-end">
            <a
              href={SITE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="editorial-link group inline-flex items-center gap-1.5 text-xs tracking-[0.08em] text-fg-soft transition-colors hover:text-fg"
            >
              <span>{copy.moreOnGithub}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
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
