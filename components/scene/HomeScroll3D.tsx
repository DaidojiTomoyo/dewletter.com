"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { SakuraStage3D } from "@/components/scene/SakuraStage3D";
import { SakuraForegroundPetals } from "@/components/scene/SakuraForegroundPetals";
import { OverviewPanel } from "@/components/scene/ChapterPanels";
import { SakuraMark } from "@/components/site/SakuraMark";
import { MarqueeBand } from "@/components/site/MarqueeBand";
import { AboutSection, ProjectsSection } from "@/components/site/WebsiteSections";
import { SiteFooter } from "@/components/site/SiteFooter";
import {
  persistLocaleCookie,
  type Locale,
  type NavSectionId,
  type SakuraAtmosphere,
  type SiteDictionary,
} from "@/lib/i18n";
import { SITE } from "@/lib/site";

interface HomeScroll3DProps {
  locale: Locale;
  dict: SiteDictionary;
}

function applyAtmosphereAttr(mode: SakuraAtmosphere) {
  if (typeof document === "undefined") return;
  if (mode === "dawn") {
    document.documentElement.setAttribute("data-atmosphere", "dawn");
  } else {
    document.documentElement.removeAttribute("data-atmosphere");
  }
}

export function HomeScroll3D({ locale, dict }: HomeScroll3DProps) {
  const router = useRouter();
  const [atmosphere, setAtmosphere] = useState<SakuraAtmosphere>("night");
  const [activeSection, setActiveSection] = useState<NavSectionId>("overview");
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileNavHidden, setMobileNavHidden] = useState(false);

  const progressRef = useRef<number>(0);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const handleAtmosphereToggle = useCallback((next: SakuraAtmosphere) => {
    setAtmosphere(next);
    applyAtmosphereAttr(next);
    try {
      window.localStorage.setItem("dewletter-sakura-mode", next);
    } catch {
      // Ignore storage errors in private mode
    }
  }, []);

  const navigateToSection = useCallback((id: NavSectionId) => {
    if (id === "overview") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleLocaleSwitch = useCallback(
    (target: Locale) => {
      if (target === locale) return;
      persistLocaleCookie(target);
      router.push(`/${target}`);
    },
    [locale, router]
  );

  // Sync saved atmosphere preference cleanly on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("dewletter-sakura-mode");
      if (saved === "dawn") {
        applyAtmosphereAttr("dawn");
        window.requestAnimationFrame(() => setAtmosphere("dawn"));
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  // Full-Page Scroll drives the Immersive 3D Sakura Tree (0 -> 1), Scroll Spy & Header Shield
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let idleTimer: number | null = null;
    const sectionOrder: NavSectionId[] = ["overview", "projects", "about"];

    function updateFromScroll() {
      const currentY = window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - vh
      );
      const docRatio = Math.max(0, Math.min(1, currentY / maxScroll));
      progressRef.current = docRatio;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${docRatio})`;
      }

      const probeY = vh * 0.4;
      let currentSection: NavSectionId = "overview";
      for (const id of sectionOrder) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probeY) {
          currentSection = id;
        }
      }
      setActiveSection((prev) =>
        prev === currentSection ? prev : currentSection
      );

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
    <div className="relative w-full bg-stage text-fg transition-colors duration-500">
      {/* Ultra-Fine Global Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-line/40"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-accent"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* FULL-PAGE IMMERSIVE 3D GROWING SAKURA TREE (Fixed across entire page) */}
      <SakuraStage3D progressRef={progressRef} atmosphere={atmosphere} />

      {/* FOREGROUND DEPTH SILK PETALS (z-25, gently sweeps in front of glass cards on scroll) */}
      <SakuraForegroundPetals
        progressRef={progressRef}
        atmosphere={atmosphere}
      />

      {/* Subtle Atmospheric Vignette & Silk Grain */}
      <div
        aria-hidden="true"
        className="sakura-vignette pointer-events-none fixed inset-0 z-10"
      />
      <div
        aria-hidden="true"
        className="silk-grain pointer-events-none fixed inset-0 z-10"
      />

      {/* Top Ambient Veil (scrollY = 0) + Solid-to-Feathered Header Shield (scrollY > 8) */}
      <div
        aria-hidden="true"
        className="header-veil pointer-events-none fixed inset-x-0 top-0 z-30 h-24 sm:h-28"
      />
      <div
        aria-hidden="true"
        className={`header-scroll-shield pointer-events-none fixed inset-x-0 top-0 z-30 h-28 transition-opacity duration-200 sm:h-32 ${
          isScrolled ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* MINIMAL OFFICIAL WEBSITE HEADER (Home · Projects · About) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-8 sm:pt-6">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => navigateToSection("overview")}
            className="pointer-events-auto group flex shrink-0 cursor-pointer items-center gap-2.5 text-left"
          >
            <span className="sakura-pill flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-accent transition-colors group-hover:border-accent-border">
              <SakuraMark className="h-4 w-4" />
            </span>
            <div className="leading-none">
              <div className="font-display whitespace-nowrap text-sm font-medium tracking-[0.03em] text-fg sm:text-[15px]">
                {SITE.name}
              </div>
              <div className="tabular-mono mt-0.5 whitespace-nowrap text-[9.5px] tracking-[0.14em] text-fg-muted">
                {SITE.domain}
              </div>
            </div>
          </button>

          {/* Center Nav (Desktop >= 1024px) */}
          <nav
            aria-label="Primary navigation"
            className="sakura-pill pointer-events-auto hidden items-center gap-0.5 rounded-full p-1 lg:inline-flex"
          >
            {dict.nav.map((item) => {
              const active = item.id === activeSection;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToSection(item.id)}
                  className={`relative flex cursor-pointer items-center whitespace-nowrap rounded-full px-4 py-1.5 text-xs transition-colors ${
                    active ? "text-fg" : "text-fg-muted hover:text-fg-soft"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="top-site-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full border border-accent-border bg-accent-soft"
                    />
                  ) : null}
                  <span className="relative z-10 font-medium">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div
              role="group"
              aria-label="Atmosphere"
              className="sakura-pill inline-flex items-center rounded-full p-0.5 text-[11px]"
            >
              {(["night", "dawn"] as const).map((mode) => {
                const selected = atmosphere === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleAtmosphereToggle(mode)}
                    className={`relative inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 transition-colors ${
                      selected
                        ? "text-cta-fg"
                        : "text-fg-muted hover:text-fg-soft"
                    }`}
                  >
                    {selected ? (
                      <motion.span
                        layoutId="atmosphere-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-full bg-cta"
                      />
                    ) : null}
                    <span className="relative z-10 inline-flex items-center gap-1">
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
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Language"
              className="sakura-pill tabular-mono inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] sm:px-3"
            >
              {(["zh", "en"] as const).map((code, idx) => {
                const active = locale === code;
                return (
                  <span key={code} className="inline-flex items-center gap-1.5">
                    {idx > 0 ? <span className="text-line-strong">/</span> : null}
                    <button
                      type="button"
                      onClick={() => handleLocaleSwitch(code)}
                      className={`cursor-pointer transition-colors ${
                        active ? "text-fg" : "text-fg-muted hover:text-fg-soft"
                      }`}
                    >
                      {code === "zh" ? "中" : "EN"}
                    </button>
                  </span>
                );
              })}
            </div>

            <a
              href={SITE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="sakura-pill group hidden items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs text-fg-soft transition-colors hover:border-accent-border hover:text-fg sm:inline-flex"
            >
              <span>{dict.topbar.github}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
            </a>
          </div>
        </div>
      </header>

      {/* FOREGROUND PAGE CONTENT OVER IMMERSIVE GROWING 3D SAKURA TREE */}
      <div className="relative z-20">
        {/* HERO */}
        <section
          id="overview"
          className="relative flex min-h-dvh items-end px-4 pt-24 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-8 md:items-center md:py-24 lg:px-14"
        >
          <div className="mx-auto flex w-full max-w-[1340px] md:justify-end">
            <div className="flex w-full justify-center md:w-[50%]">
              <OverviewPanel
                dict={dict}
                onExploreProjects={() => navigateToSection("projects")}
              />
            </div>
          </div>
        </section>

        {/* PURE VISUAL BREATHING WINDOW: Lets the user watch Early-Spring -> Full-Bloom & Overhang unfold unobstructed */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-[36vh] w-full sm:h-[42vh]"
        />

        {/* FULL-WIDTH MARQUEE */}
        <MarqueeBand />

        {/* FULL-WIDTH PROJECTS & ABOUT */}
        <main>
          <ProjectsSection dict={dict} />
          <AboutSection dict={dict} />
        </main>

        {/* FULL-WIDTH OFFICIAL FOOTER */}
        <SiteFooter
          locale={locale}
          dict={dict}
          atmosphere={atmosphere}
          onNavigate={navigateToSection}
          onAtmosphereToggle={handleAtmosphereToggle}
          onLocaleSwitch={handleLocaleSwitch}
        />
      </div>

      {/* Compact Floating Mobile Nav (< lg): Home · Projects · About */}
      <nav
        aria-label="Mobile navigation"
        data-hud-interactive
        className={`sakura-pill fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-1 rounded-full p-1 transition-all duration-300 lg:hidden ${
          mobileNavHidden
            ? "pointer-events-none translate-y-20 opacity-0"
            : "pointer-events-auto translate-y-0 opacity-100"
        }`}
      >
        {dict.nav.map((item) => {
          const active = item.id === activeSection;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToSection(item.id)}
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                active
                  ? "border-accent-border bg-accent-soft font-medium text-fg"
                  : "border-transparent text-fg-muted hover:text-fg-soft"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
