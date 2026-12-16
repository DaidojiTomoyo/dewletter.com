"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { SakuraMark } from "@/components/site/SakuraMark";
import type {
  Locale,
  NavSectionId,
  SakuraAtmosphere,
  SiteDictionary,
} from "@/lib/i18n";
import { SITE } from "@/lib/site";

interface SiteHeaderProps {
  locale: Locale;
  dict: SiteDictionary;
  atmosphere: SakuraAtmosphere;
  activeRoute: NavSectionId;
  worksCount: number;
  isScrolled: boolean;
  mobileNavHidden: boolean;
  onAtmosphereToggle: (mode: SakuraAtmosphere) => void;
  onLocaleSwitch: (target: Locale) => void;
}

function getRouteHref(locale: Locale, id: NavSectionId): string {
  if (id === "overview") return `/${locale}`;
  if (id === "projects") return `/${locale}/projects`;
  return `/${locale}/about`;
}

/**
 * Floating Atelier Header:
 * - Whisper-open editorial framing at top of page
 * - Smoothly tightens into a refined translucent glass/washi capsule on scroll
 *   so scrolling content never collides visually with header controls
 * - Tactile single-tap atmosphere toggle + crisp bilingual switch + mobile dock
 */
export function SiteHeader({
  locale,
  dict,
  atmosphere,
  activeRoute,
  worksCount,
  isScrolled,
  mobileNavHidden,
  onAtmosphereToggle,
  onLocaleSwitch,
}: SiteHeaderProps) {
  const paddedCount = String(worksCount).padStart(2, "0");
  const isDawn = atmosphere === "dawn";

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-3.5 sm:px-8 sm:pt-5 lg:px-12">
        <div
          className={`mx-auto flex max-w-[1340px] items-center justify-between gap-3 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled
              ? "header-capsule rounded-full px-4 py-2.5 sm:px-6 sm:py-2.5"
              : "rounded-full border border-transparent bg-transparent px-1 py-2 sm:px-2"
          }`}
        >
          {/* Left: Brand Signature */}
          <Link
            href={`/${locale}`}
            className="pointer-events-auto group flex shrink-0 items-center gap-2.5 text-left sm:gap-3"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent-border/70 bg-accent-soft text-accent transition-transform duration-500 group-hover:rotate-72 sm:h-8 sm:w-8">
              <SakuraMark className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <div className="leading-none">
              <div className="font-display whitespace-nowrap text-[15.5px] font-medium tracking-[0.02em] text-fg sm:text-[17px]">
                {SITE.name}
              </div>
              <div className="tabular-mono mt-0.5 whitespace-nowrap text-[9px] tracking-[0.2em] text-fg-muted uppercase">
                {SITE.domain}
              </div>
            </div>
          </Link>

          {/* Center: Pure Page Navigation (Desktop >= 1024px) */}
          <nav
            aria-label="Primary navigation"
            className="pointer-events-auto hidden items-center gap-1 lg:inline-flex"
          >
            {dict.nav.map((item) => {
              const active = item.id === activeRoute;
              const href = getRouteHref(locale, item.id);
              return (
                <Link
                  key={item.id}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative inline-flex items-baseline gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] tracking-[0.08em] transition-colors ${
                    active ? "text-fg" : "text-fg-muted hover:text-fg"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="desktop-nav-active"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full border border-accent-border/60 bg-accent-soft"
                    />
                  ) : null}
                  <span className="font-medium">{item.label}</span>
                  {item.id === "projects" ? (
                    <span className="font-accent text-[11px] italic text-gold">
                      {paddedCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Right: Unified Tactile Controls */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Tactile Atmosphere Pill Toggle */}
            <button
              type="button"
              aria-label={dict.topbar.atmosphereAria}
              aria-pressed={isDawn}
              onClick={() => onAtmosphereToggle(isDawn ? "night" : "dawn")}
              className="group inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-stage/40 px-2.5 py-1 text-[11px] text-fg-soft transition-all duration-300 hover:border-accent-border hover:text-fg sm:px-3"
            >
              <span className="relative flex h-3.5 w-3.5 items-center justify-center text-accent transition-transform duration-300 group-hover:rotate-12">
                {isDawn ? (
                  <Sun className="h-3.5 w-3.5 text-gold" strokeWidth={1.8} />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} />
                )}
              </span>
              <span className="hidden whitespace-nowrap font-medium tracking-[0.06em] sm:inline">
                {isDawn ? dict.topbar.dawnLabel : dict.topbar.nightLabel}
              </span>
            </button>

            {/* Locale Segmented Switch */}
            <div
              role="group"
              aria-label="Language"
              className="tabular-mono inline-flex items-center rounded-full border border-line bg-stage/40 p-0.5 text-[10.5px]"
            >
              {(["zh", "en"] as const).map((code) => {
                const active = locale === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLocaleSwitch(code)}
                    className={`cursor-pointer rounded-full px-2 py-0.5 transition-colors ${
                      active
                        ? "bg-cta font-medium text-cta-fg"
                        : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    {code === "zh" ? "中" : "EN"}
                  </button>
                );
              })}
            </div>

            <a
              href={SITE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="editorial-link group hidden items-center gap-1 pl-1 text-xs text-fg-soft transition-colors hover:text-fg md:inline-flex"
            >
              <span>{dict.topbar.github}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </header>

      {/* Mobile Floating Dock (< lg) */}
      <nav
        aria-label="Mobile navigation"
        data-no-breeze
        className={`atelier-pill fixed bottom-[calc(0.95rem+env(safe-area-inset-bottom))] left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-1 rounded-full p-1.5 transition-all duration-300 lg:hidden ${
          mobileNavHidden
            ? "pointer-events-none translate-y-20 opacity-0"
            : "pointer-events-auto translate-y-0 opacity-100"
        }`}
      >
        {dict.nav.map((item) => {
          const active = item.id === activeRoute;
          const href = getRouteHref(locale, item.id);
          return (
            <Link
              key={item.id}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs tracking-[0.06em] transition-colors ${
                active ? "font-medium text-fg" : "text-fg-muted hover:text-fg"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full border border-accent-border/70 bg-accent-soft"
                />
              ) : null}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
