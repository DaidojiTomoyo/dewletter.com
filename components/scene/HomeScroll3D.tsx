"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SakuraStage3D } from "@/components/scene/SakuraStage3D";
import { SakuraForegroundPetals } from "@/components/scene/SakuraForegroundPetals";
import { OverviewPanel } from "@/components/scene/ChapterPanels";
import { MarqueeBand } from "@/components/site/MarqueeBand";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ProjectsSection } from "@/components/site/WebsiteSections";
import { SiteFooter } from "@/components/site/SiteFooter";
import { useAtmosphere } from "@/components/site/useAtmosphere";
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
  const { atmosphere, handleAtmosphereToggle } = useAtmosphere();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileNavHidden, setMobileNavHidden] = useState(false);

  const progressRef = useRef<number>(0);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const worksCount = useMemo(() => getAllWorks(dict).length, [dict]);

  const scrollToFeatured = useCallback(() => {
    scrollTo("#featured", { offset: -24 });
  }, [scrollTo]);

  const handleLocaleSwitch = useCallback(
    (target: Locale) => {
      if (target === locale) return;
      persistLocaleCookie(target);
      router.push(`/${target}`);
    },
    [locale, router]
  );

  // Full-Page Scroll drives the Immersive 3D Sakura Tree (0 -> 1) & Header Shield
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
      progressRef.current = docRatio;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${docRatio})`;
      }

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

      {/* FULL-PAGE IMMERSIVE 3D GROWING SAKURA TREE */}
      <SakuraStage3D progressRef={progressRef} atmosphere={atmosphere} />

      {/* FOREGROUND DEPTH SILK PETALS */}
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

      {/* ARCHITECTURAL SITE HEADER (Pure Route Navigation: Home stays active on `/`) */}
      <SiteHeader
        locale={locale}
        dict={dict}
        atmosphere={atmosphere}
        activeRoute="overview"
        worksCount={worksCount}
        isScrolled={isScrolled}
        mobileNavHidden={mobileNavHidden}
        onAtmosphereToggle={handleAtmosphereToggle}
        onLocaleSwitch={handleLocaleSwitch}
      />

      {/* FOREGROUND PAGE CONTENT OVER IMMERSIVE GROWING 3D SAKURA TREE */}
      <div className="relative z-20">
        {/* HERO */}
        <section
          id="overview"
          className="relative flex min-h-dvh items-end px-5 pt-24 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-9 md:items-center md:py-24 lg:px-14"
        >
          <div className="mx-auto flex w-full max-w-[1340px] md:justify-end">
            <div className="flex w-full justify-center md:w-[50%]">
              <OverviewPanel
                dict={dict}
                onExploreProjects={scrollToFeatured}
              />
            </div>
          </div>

          {/* Delicate Animated Vertical Silk Scroll Cue */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute right-14 bottom-10 hidden items-center gap-3 transition-opacity duration-500 md:flex ${
              isScrolled ? "opacity-0" : "opacity-80"
            }`}
          >
            <span className="tabular-mono text-[9.5px] tracking-[0.28em] text-fg-muted uppercase">
              SCROLL
            </span>
            <span className="relative block h-12 w-px overflow-hidden bg-line-strong">
              <span className="scroll-silk-bar absolute inset-x-0 top-0 h-5 bg-accent" />
            </span>
          </div>
        </section>

        {/* BREATHING WINDOW 1: Early-Spring -> Blossoming Boughs Unfold Unobstructed */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-[46vh] w-full sm:h-[56vh]"
        />

        {/* VELOCITY-REACTIVE KINETIC MARQUEE */}
        <MarqueeBand />

        {/* WIDESCREEN 16:9 FEATURED CINEMA CHAPTERS + ARCHIVE PORTAL */}
        <main>
          <ProjectsSection locale={locale} dict={dict} />

          {/* CLOSING SAKURA BREATHING WINDOW */}
          <div
            aria-hidden="true"
            className="pointer-events-none h-[16vh] w-full sm:h-[22vh]"
          />
        </main>

        {/* FULL-WIDTH OFFICIAL FOOTER */}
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
