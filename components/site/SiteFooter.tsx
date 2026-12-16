"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight, Moon, Sun } from "lucide-react";
import { SakuraMark } from "@/components/site/SakuraMark";
import { useSmoothScroll } from "@/components/site/SmoothScrollProvider";
import type {
  Locale,
  NavSectionId,
  SakuraAtmosphere,
  SiteDictionary,
} from "@/lib/i18n";
import { getCurrentYear, SITE } from "@/lib/site";

interface SiteFooterProps {
  locale: Locale;
  dict: SiteDictionary;
  atmosphere: SakuraAtmosphere;
  onAtmosphereToggle: (mode: SakuraAtmosphere) => void;
  onLocaleSwitch: (target: Locale) => void;
}

function getRouteHref(locale: Locale, id: NavSectionId): string {
  if (id === "overview") return `/${locale}`;
  if (id === "projects") return `/${locale}/projects`;
  return `/${locale}/about`;
}

export function SiteFooter({
  locale,
  dict,
  atmosphere,
  onAtmosphereToggle,
  onLocaleSwitch,
}: SiteFooterProps) {
  const copy = dict.footer;
  const { scrollTo } = useSmoothScroll();
  const currentYear = getCurrentYear();

  return (
    <footer
      className="footer-ambient relative border-t border-line px-5 pt-14 pb-[calc(6.5rem+env(safe-area-inset-bottom))] backdrop-blur-xl sm:px-9 sm:pt-16 lg:px-14 lg:pb-12"
      style={{ backgroundColor: "var(--bg-panel-bottom)" }}
    >
      <div className="mx-auto max-w-[1220px]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link
              href={`/${locale}`}
              className="group inline-flex items-center gap-3 text-left"
            >
              <SakuraMark className="h-4 w-4 shrink-0 text-accent transition-transform duration-500 group-hover:rotate-72" />
              <div className="leading-none">
                <div className="font-display text-lg font-medium tracking-[0.02em] text-fg">
                  {SITE.name}
                </div>
                <div className="tabular-mono mt-0.5 text-[10px] tracking-[0.16em] text-fg-muted">
                  {SITE.domain}
                </div>
              </div>
            </Link>
          </div>

          {/* Pure Route Navigation */}
          <div className="md:col-span-2">
            <div className="tabular-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
              {copy.navTitle}
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {dict.nav.map((item) => (
                <li key={item.id}>
                  <Link
                    href={getRouteHref(locale, item.id)}
                    className="editorial-link inline-block text-fg-soft transition-colors hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* External Links */}
          <div className="md:col-span-3">
            <div className="tabular-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
              {copy.linksTitle}
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href={SITE.works.christmas.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 text-fg-soft transition-colors hover:text-accent"
                >
                  <span>{copy.christmasWork}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </li>
              <li>
                <a
                  href={SITE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 text-fg-soft transition-colors hover:text-accent"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </li>
              <li>
                <a
                  href={SITE.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 text-fg-soft transition-colors hover:text-accent"
                >
                  <span>{copy.sourceRepo}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Controls */}
          <div className="flex flex-col items-start gap-3 md:col-span-2 md:items-end">
            <div className="inline-flex items-center gap-2 text-[11px]">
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
                      className={`inline-flex cursor-pointer items-center gap-1 transition-colors ${
                        selected
                          ? "font-medium text-accent"
                          : "text-fg-muted hover:text-fg-soft"
                      }`}
                    >
                      {mode === "night" ? (
                        <Moon className="h-3 w-3" />
                      ) : (
                        <Sun className="h-3 w-3" />
                      )}
                      <span>
                        {mode === "night"
                          ? dict.topbar.nightLabel
                          : dict.topbar.dawnLabel}
                      </span>
                    </button>
                  </span>
                );
              })}
            </div>

            <div className="tabular-mono inline-flex items-center gap-2 text-xs">
              {(["zh", "en"] as const).map((code, idx) => (
                <span key={code} className="inline-flex items-center gap-2">
                  {idx > 0 ? <span className="text-line-strong">/</span> : null}
                  <button
                    type="button"
                    onClick={() => onLocaleSwitch(code)}
                    className={`cursor-pointer transition-colors ${
                      locale === code
                        ? "font-medium text-fg"
                        : "text-fg-muted hover:text-fg-soft"
                    }`}
                  >
                    {code === "zh" ? "中文" : "EN"}
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="tabular-mono mt-10 flex items-center justify-between gap-4 border-t border-line pt-5 text-[11px] text-fg-muted">
          <span suppressHydrationWarning>
            © {currentYear} {SITE.name}
          </span>
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="group inline-flex cursor-pointer items-center gap-1 text-fg-soft transition-colors hover:text-accent"
          >
            <span>{copy.backToTop}</span>
            <ArrowUp className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
