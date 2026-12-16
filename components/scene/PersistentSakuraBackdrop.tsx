"use client";

import { useEffect, useRef } from "react";
import { SakuraStage3D } from "@/components/scene/SakuraStage3D";
import { SakuraForegroundPetals } from "@/components/scene/SakuraForegroundPetals";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";

/**
 * Single persistent 3D WebGL stage + interactive foreground petal layer mounted
 * once in the root layout. Survives every route & locale transition with zero
 * context teardown, zero blank flashes, and fluid camera/bloom choreography.
 */
export function PersistentSakuraBackdrop() {
  const { atmosphere, routeMode, progressRef, veilDimRef, breezeRef } =
    useSiteExperience();
  const veilRef = useRef<HTMLDivElement>(null);

  // Smoothly interpolate the calm atmospheric veil opacity without React re-renders
  useEffect(() => {
    let current = veilDimRef.current;
    let rafId = 0;

    function tick() {
      rafId = window.requestAnimationFrame(tick);
      const target = veilDimRef.current;
      current += (target - current) * 0.08;
      if (veilRef.current) {
        veilRef.current.style.opacity = current.toFixed(3);
      }
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [veilDimRef]);

  return (
    <>
      <SakuraStage3D
        progressRef={progressRef}
        breezeRef={breezeRef}
        atmosphere={atmosphere}
        routeMode={routeMode}
      />

      {/* Adaptive Atmospheric Calm Veil — softens background canopy behind dense gallery sections */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] transition-colors duration-500"
        style={{
          backgroundColor: "var(--bg-stage)",
          opacity: 0,
        }}
      />

      {/* Subtle Edge Vignette & Handmade Washi / Silk Grain */}
      <div
        aria-hidden="true"
        className="sakura-vignette pointer-events-none fixed inset-0 z-10"
      />
      <div
        aria-hidden="true"
        className="silk-grain pointer-events-none fixed inset-0 z-10"
      />

      {/* Interactive Foreground Silk Petals + Click Ripple Flurry */}
      <SakuraForegroundPetals
        progressRef={progressRef}
        breezeRef={breezeRef}
        atmosphere={atmosphere}
      />
    </>
  );
}
