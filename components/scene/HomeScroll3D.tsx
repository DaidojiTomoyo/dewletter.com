"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { OverviewPanel } from "@/components/scene/ChapterPanels";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ProjectsSection } from "@/components/site/WebsiteSections";
import { SiteFooter } from "@/components/site/SiteFooter";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
import { useSmoothScroll } from "@/components/site/SmoothScrollProvider";
import {
  persistLocaleCookie,
  type Locale,
  type SiteDictionary,
} from "@/lib/i18n";
import { getAllWorks } from "@/lib/works";

interface HomeScroll3DProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function HomeScroll3D({ locale, dict }: HomeScroll3DProps) {
  const router = useRouter();
  const { scrollTo } = useSmoothScroll();
  const { atmosphere, setAtmosphere } = useSiteExperience();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileNavHidden, setMobileNavHidden] = useState(false);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const worksCount = useMemo(() => getAllWorks(dict).length, [dict]);

  const scrollToFeatured = useCallback(() => {
    scrollTo("#featured", { offset: -20 });
  }, [scrollTo]);

  const handleLocaleSwitch = useCallback(
    (target: Locale) => {
      if (target === locale) return;
      persistLocaleCookie(target);
      router.push(`/${target}`);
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

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${docRatio})`;
      }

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
    <div className="relative w-full">
      {/* Ultra-Fine Sakura-Gold Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-line/40"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-gradient-to-r from-accent via-accent-strong to-gold"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Floating Header */}
      <SiteHeader
        locale={locale}
        dict={dict}
        atmosphere={atmosphere}
        activeRoute="overview"
        worksCount={worksCount}
        isScrolled={isScrolled}
        mobileNavHidden={mobileNavHidden}
        onAtmosphereToggle={setAtmosphere}
        onLocaleSwitch={handleLocaleSwitch}
      />

      {/* HERO */}
      <section
        id="overview"
        className="relative flex min-h-dvh items-end md:items-center"
      >
        {/* Mobile Seamless Rising Mist Veil */}
        <div
          aria-hidden="true"
          className="hero-mobile-mist pointer-events-none absolute inset-x-0 bottom-0 h-[56%] md:hidden"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1340px] px-5 pt-28 pb-[calc(6.2rem+env(safe-area-inset-bottom))] sm:px-9 md:py-28 lg:px-14">
          <div className="flex w-full md:justify-end">
            <div className="flex w-full justify-center md:w-[50%] md:justify-start">
              <OverviewPanel
                locale={locale}
                dict={dict}
                onExploreProjects={scrollToFeatured}
              />
            </div>
          </div>
        </div>

        {/* Bottom Scroll Silk Thread Cue */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute right-14 bottom-9 hidden items-center gap-3.5 transition-opacity duration-500 md:flex ${
            isScrolled ? "opacity-0" : "opacity-80"
          }`}
        >
          <span className="tabular-mono text-[9.5px] tracking-[0.26em] text-fg-muted uppercase">
            {dict.hero.scrollCue}
          </span>
          <span className="relative block h-11 w-px overflow-hidden bg-line-strong">
            <span className="scroll-silk-bar absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-accent to-gold" />
          </span>
        </div>
      </section>

      {/* Sakura Bloom Transition Space */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-[12vh] w-full sm:h-[18vh]"
      />

      {/* SELECTED WORKS + PORTALS */}
      <main>
        <ProjectsSection locale={locale} dict={dict} />
      </main>

      {/* FOOTER */}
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
