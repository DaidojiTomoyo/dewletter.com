"use client";

import { motion } from "motion/react";
import { PrismMark } from "@/components/site/PrismMark";
import { TransitionLink } from "@/components/site/TransitionLink";
import { WechatOfficialModal } from "@/components/site/WechatOfficialModal";
import { useRouteTransition } from "@/components/site/RouteTransitionProvider";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
import {
  persistLocaleCookie,
  type Locale,
  type NavRouteId,
  type SiteDictionary,
} from "@/lib/i18n";
import { SITE } from "@/lib/site";

interface SiteHeaderProps {
  locale: Locale;
  dict: SiteDictionary;
  activeRoute: NavRouteId;
  showViewSwitch?: boolean;
}

const GALLERY_EASE = [0.22, 1, 0.36, 1] as const;

export function SiteHeader({
  locale,
  dict,
  activeRoute,
  showViewSwitch = false,
}: SiteHeaderProps) {
  const { theme, toggleTheme, homeView, setHomeView, openWechat } =
    useSiteExperience();
  const { navigateTo } = useRouteTransition();

  function handleLocaleSwitch(next: Locale) {
    if (next === locale) return;
    persistLocaleCookie(next);
    const suffix =
      activeRoute === "projects"
        ? "/projects"
        : activeRoute === "about"
          ? "/about"
          : "";
    navigateTo(`/${next}${suffix}`);
  }

  const navItems: Array<{ id: NavRouteId; label: string; href: string }> = [
    { id: "overview", label: dict.topbar.index, href: `/${locale}` },
    { id: "projects", label: dict.topbar.works, href: `/${locale}/projects` },
    { id: "about", label: dict.topbar.info, href: `/${locale}/about` },
  ];

  return (
    <>
      <header className="gallery-topbar fixed inset-x-0 top-0 z-40 flex items-center justify-between px-[var(--edge)]">
        {/* Left: Sharp Monograph Mark + Editorial Links (all >= 40px tap height!) */}
        <div className="flex items-center gap-3.5 sm:gap-8">
          <TransitionLink
            href={`/${locale}`}
            aria-label={SITE.name}
            className="inline-flex min-h-10 items-center pr-1 text-ink transition-opacity hover:opacity-75"
          >
            <PrismMark className="h-[23px] w-[28px]" />
          </TransitionLink>

          <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-5">
            {navItems.map((item) => {
              const active = item.id === activeRoute;
              return (
                <TransitionLink
                  key={item.id}
                  href={item.href}
                  className={`voice-serif inline-flex min-h-10 items-center px-2 text-[15.5px] transition-colors sm:px-1.5 sm:text-[16px] ${
                    active ? "text-ink" : "text-dim hover:text-ink"
                  }`}
                >
                  {item.label}
                </TransitionLink>
              );
            })}
          </nav>
        </div>

        {/* Right: Minimal Controls — WeChat, GitHub, 40x40 Theme Toggle, 36x40 Locale Buttons */}
        <div className="flex items-center gap-1 sm:gap-4">
          <button
            type="button"
            onClick={openWechat}
            className="voice-serif hidden min-h-10 cursor-pointer items-center px-1.5 text-[15.5px] text-dim transition-colors hover:text-ink sm:inline-flex"
          >
            {dict.topbar.wechat}
          </button>

          <a
            href={SITE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="voice-serif hidden min-h-10 items-center px-1.5 text-[15.5px] text-dim transition-colors hover:text-ink sm:inline-flex"
          >
            {dict.topbar.github}
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dict.topbar.themeAria}
            title={dict.topbar.themeAria}
            className="flex h-10 w-10 cursor-pointer items-center justify-center text-ink transition-opacity hover:opacity-70"
          >
            {theme === "dark" ? (
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="h-[16px] w-[16px]"
              >
                <path
                  d="M17.2 12.4A7.3 7.3 0 0 1 7.6 2.8a7.3 7.3 0 1 0 9.6 9.6Z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="h-[17px] w-[17px]"
              >
                <circle
                  cx="10"
                  cy="10"
                  r="3.5"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <path
                  d="M10 2.2v2M10 15.8v2M2.2 10h2M15.8 10h2M4.5 4.5l1.4 1.4M14.1 14.1l1.4 1.4M15.5 4.5l-1.4 1.4M5.9 14.1l-1.4 1.4"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>

          <div
            role="group"
            aria-label="Language"
            className="voice-chrome flex items-center text-[11px]"
          >
            <button
              type="button"
              onClick={() => handleLocaleSwitch("zh")}
              className={`inline-flex min-h-10 min-w-9 cursor-pointer items-center justify-center px-1.5 transition-colors ${
                locale === "zh" ? "text-ink" : "text-dim hover:text-ink"
              }`}
            >
              中
            </button>
            <span aria-hidden="true" className="text-line-strong">
              /
            </span>
            <button
              type="button"
              onClick={() => handleLocaleSwitch("en")}
              className={`inline-flex min-h-10 min-w-9 cursor-pointer items-center justify-center px-1.5 transition-colors ${
                locale === "en" ? "text-ink" : "text-dim hover:text-ink"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      {/* Top-Right GALLERY | LIST Pill Switcher (>= 36px touch target height) */}
      {showViewSwitch ? (
        <div
          role="tablist"
          aria-label="Exhibition View"
          className="gallery-view-switch fixed top-[calc(var(--bar-h)+0.55rem)] right-[var(--edge)] z-30 flex items-center rounded-full border border-white/16 bg-[#242423]/88 p-[3px] backdrop-blur-md"
        >
          {(["gallery", "list"] as const).map((mode) => {
            const active = homeView === mode;
            const label =
              mode === "gallery"
                ? dict.topbar.viewGallery
                : dict.topbar.viewList;
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHomeView(mode)}
                className={`voice-chrome relative inline-flex min-h-9 cursor-pointer items-center rounded-full px-4 text-[10px] transition-colors ${
                  active ? "text-[#111110]" : "text-white/75 hover:text-white"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="gallery-list-pill"
                    transition={{ duration: 0.26, ease: GALLERY_EASE }}
                    className="absolute inset-0 rounded-full bg-white"
                  />
                ) : null}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      <WechatOfficialModal dict={dict} />
    </>
  );
}
