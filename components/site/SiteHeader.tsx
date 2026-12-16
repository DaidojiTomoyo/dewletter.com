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
 * Architectural Awwwards-style minimal header with 100% pure page routes:
 * - Home (`/[lang]`)
 * - Projects (`/[lang]/projects`) with subtle superscript count
 * - About (`/[lang]/about`)
 * Zero mixed anchor/route ambiguity across the entire site.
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

  return (
    <>
      {/* Top Ambient Veil (scrollY = 0) + Solid-to-Feathered Header Shield (scrollY > 8) */}
      <div
        aria-hidden="true"
        className="header-veil pointer-events-none fixed inset-x-0 top-0 z-30 h-24 sm:h-28"
      />
      <div
        aria-hidden="true"
        className={`header-scroll-shield pointer-events-none fixed inset-x-0 top-0 z-30 h-24 transition-opacity duration-200 sm:h-28 ${
          isScrolled ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* ARCHITECTURAL EDITORIAL HEADER */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-5 pt-4 sm:px-9 sm:pt-6 lg:px-14">
        <div
          className={`mx-auto flex max-w-[1360px] items-center justify-between gap-4 pb-3.5 transition-colors duration-300 ${
            isScrolled ? "border-b border-line/70" : "border-b border-transparent"
          }`}
        >
          {/* Brand Signature -> Home Route */}
          <Link
            href={`/${locale}`}
            className="pointer-events-auto group flex shrink-0 items-center gap-3 text-left"
          >
            <SakuraMark className="h-4 w-4 shrink-0 text-accent transition-transform duration-500 group-hover:rotate-72" />
            <div className="leading-none">
              <div className="font-display whitespace-nowrap text-[16px] font-medium tracking-[0.02em] text-fg sm:text-[17px]">
                {SITE.name}
              </div>
              <div className="tabular-mono mt-0.5 whitespace-nowrap text-[9.5px] tracking-[0.18em] text-fg-muted uppercase">
                {SITE.domain}
              </div>
            </div>
          </Link>

          {/* Center Pure Page Navigation (Desktop >= 1024px) */}
          <nav
            aria-label="Primary navigation"
            className="pointer-events-auto hidden items-center gap-9 lg:inline-flex"
          >
            {dict.nav.map((item) => {
              const active = item.id === activeRoute;
              const href = getRouteHref(locale, item.id);
              return (
                <Link
                  key={item.id}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative inline-flex items-baseline gap-1.5 py-1.5 text-[12.5px] tracking-[0.08em] transition-colors ${
                    active ? "text-fg" : "text-fg-muted hover:text-fg"
                  }`}
                >
                  <span className="font-medium">{item.label}</span>
                  {item.id === "projects" ? (
                    <span className="tabular-mono text-[9.5px] text-accent/85">
                      {paddedCount}
                    </span>
                  ) : null}
                  {active ? (
                    <motion.span
                      layoutId="header-nav-underline"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 34,
                      }}
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-accent"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Right Unified Hairline Control Strip */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-3 text-xs sm:gap-4">
            {/* Night / Dawn minimal toggle */}
            <div
              role="group"
              aria-label="Atmosphere"
              className="inline-flex items-center gap-2 text-[11px]"
            >
              {(["night", "dawn"] as const).map((mode, idx) => {
                const selected = atmosphere === mode;
                return (
                  <span key={mode} className="inline-flex items-center gap-2">
                    {idx > 0 ? (
                      <span className="text-line-strong">/</span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onAtmosphereToggle(mode)}
                      className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap transition-colors ${
                        selected
                          ? "font-medium text-accent"
                          : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      {mode === "night" ? (
                        <Moon className="h-3 w-3" strokeWidth={1.7} />
                      ) : (
                        <Sun className="h-3 w-3" strokeWidth={1.7} />
                      )}
                      <span className="hidden sm:inline">
                        {mode === "night"
                          ? dict.topbar.nightLabel
                          : dict.topbar.dawnLabel}
                      </span>
                    </button>
                  </span>
                );
              })}
            </div>

            <span aria-hidden="true" className="h-3 w-px bg-line-strong" />

            {/* Language toggle */}
            <div
              role="group"
              aria-label="Language"
              className="tabular-mono inline-flex items-center gap-1.5 text-[11px]"
            >
              {(["zh", "en"] as const).map((code, idx) => {
                const active = locale === code;
                return (
                  <span key={code} className="inline-flex items-center gap-1.5">
                    {idx > 0 ? <span className="text-line-strong">/</span> : null}
                    <button
                      type="button"
                      onClick={() => onLocaleSwitch(code)}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? "font-medium text-fg"
                          : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      {code === "zh" ? "中" : "EN"}
                    </button>
                  </span>
                );
              })}
            </div>

            <span
              aria-hidden="true"
              className="hidden h-3 w-px bg-line-strong sm:inline-block"
            />

            <a
              href={SITE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="editorial-link group hidden items-center gap-1 text-xs text-fg-soft transition-colors hover:text-fg sm:inline-flex"
            >
              <span>{dict.topbar.github}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
            </a>
          </div>
        </div>
      </header>

      {/* Compact Floating Mobile Nav (< lg): Pure Page Routes */}
      <nav
        aria-label="Mobile navigation"
        data-hud-interactive
        className={`sakura-pill fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-1 rounded-full px-2 py-1 transition-all duration-300 lg:hidden ${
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
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                active
                  ? "bg-accent-soft font-medium text-fg"
                  : "text-fg-muted hover:text-fg-soft"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
