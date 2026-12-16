"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import type { SakuraAtmosphere } from "@/lib/i18n";

interface SakuraForegroundPetalsProps {
  progressRef: MutableRefObject<number>;
  atmosphere: SakuraAtmosphere;
}

interface ForegroundPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  flip: number;
  vflip: number;
  depth: number;
  phase: number;
  threshold: number;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Lightweight 2D Canvas foreground petal plane (z-25) that sits gently IN FRONT
 * of content cards & responds immediately to scroll velocity. Creates cinema-grade
 * 3-plane parallax depth (3D Tree -> Frosted Glass UI -> Soft Foreground Petals),
 * making scroll motion unmistakably tangible even on narrow mobile viewports.
 */
export function SakuraForegroundPetals({
  progressRef,
  atmosphere,
}: SakuraForegroundPetalsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const atmosphereRef = useRef<SakuraAtmosphere>(atmosphere);

  useEffect(() => {
    atmosphereRef.current = atmosphere;
  }, [atmosphere]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    resize();
    window.addEventListener("resize", resize);

    const PETAL_COUNT = 28;
    let seed = 20260419;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    const petals: ForegroundPetal[] = Array.from(
      { length: PETAL_COUNT },
      (_, idx) => ({
        x: rand() * width,
        y: rand() * height,
        vx: 26 + rand() * 44,
        vy: 34 + rand() * 52,
        size: 6.5 + rand() * 9.5,
        rot: rand() * Math.PI * 2,
        vrot: (rand() - 0.5) * 1.9,
        flip: rand() * Math.PI * 2,
        vflip: 1.2 + rand() * 2.1,
        depth: 0.45 + rand() * 0.55,
        phase: rand() * Math.PI * 2,
        // First 4 petals drift quietly even at 0%; remaining 24 awaken swiftly on scroll!
        threshold: idx < 4 ? 0 : 0.04 + ((idx - 4) / (PETAL_COUNT - 4)) * 0.82,
      })
    );

    let smoothP = clamp01(progressRef.current);
    let windGust = 0;
    let signedGust = 0;
    let lastTime = performance.now();
    let rafId = 0;

    function drawNotchedPetal(
      context: CanvasRenderingContext2D,
      size: number,
      isDawn: boolean,
      alpha: number
    ) {
      context.beginPath();
      context.moveTo(0, size * 0.62);
      context.bezierCurveTo(
        -size * 0.72,
        size * 0.22,
        -size * 0.62,
        -size * 0.55,
        -size * 0.14,
        -size * 0.62
      );
      context.lineTo(0, -size * 0.42);
      context.lineTo(size * 0.14, -size * 0.62);
      context.bezierCurveTo(
        size * 0.62,
        -size * 0.55,
        size * 0.72,
        size * 0.22,
        0,
        size * 0.62
      );
      context.closePath();

      const grad = context.createLinearGradient(0, -size * 0.65, 0, size * 0.65);
      if (isDawn) {
        grad.addColorStop(0, `rgba(255, 224, 236, ${alpha * 0.92})`);
        grad.addColorStop(0.65, `rgba(232, 152, 182, ${alpha * 0.85})`);
        grad.addColorStop(1, `rgba(198, 96, 134, ${alpha * 0.8})`);
      } else {
        grad.addColorStop(0, `rgba(255, 245, 249, ${alpha * 0.92})`);
        grad.addColorStop(0.6, `rgba(247, 198, 218, ${alpha * 0.82})`);
        grad.addColorStop(1, `rgba(222, 146, 178, ${alpha * 0.68})`);
      }
      context.fillStyle = grad;
      context.fill();
    }

    function frame(now: number) {
      rafId = window.requestAnimationFrame(frame);
      if (!ctx) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now * 0.001;

      const targetP = clamp01(progressRef.current);
      const deltaP = targetP - smoothP;
      smoothP += deltaP * 0.11;

      // Scroll-velocity wind impulse: every wheel turn or thumb swipe immediately whips a gentle cherry gust!
      const rawImpulse = Math.min(2.2, Math.abs(deltaP) * 26);
      windGust += (rawImpulse - windGust) * (rawImpulse > windGust ? 0.24 : 0.065);
      const targetSigned = Math.max(-1.8, Math.min(1.8, deltaP * 24));
      signedGust += (targetSigned - signedGust) * 0.14;

      const isDawn = atmosphereRef.current === "dawn";
      const isCompact = width < 768;
      const sizeScale = isCompact ? 1.08 : 1.0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Active density ramps immediately as soon as user starts scrolling (plus brief surge on swipe!)
      const activeLevel = clamp01(smoothP * 1.15 + windGust * 0.38);

      for (let i = 0; i < petals.length; i += 1) {
        const pt = petals[i];
        const reveal =
          pt.threshold === 0
            ? 1
            : smoothstep(pt.threshold - 0.05, pt.threshold + 0.12, activeLevel);

        // Physics runs continuously so revealed petals are already gracefully mid-flight
        const speedMult = 0.65 + smoothP * 0.7 + windGust * 2.25;
        const breezeX =
          (pt.vx * speedMult +
            Math.sin(elapsed * 1.15 + pt.phase) * 24 +
            signedGust * 130 * pt.depth) *
          dt;
        const breezeY =
          (pt.vy * (0.65 + smoothP * 0.55 + windGust * 1.2) +
            Math.cos(elapsed * 0.9 + pt.phase) * 14 -
            signedGust * 55 * pt.depth) *
          dt;

        pt.x += breezeX;
        pt.y += breezeY;
        pt.rot += (pt.vrot + signedGust * 1.4) * dt;
        pt.flip += pt.vflip * (1 + windGust * 0.9) * dt;

        const pad = 36;
        if (pt.x > width + pad) pt.x = -pad;
        if (pt.x < -pad) pt.x = width + pad;
        if (pt.y > height + pad) {
          pt.y = -pad;
          pt.x = Math.random() * width;
        }
        if (pt.y < -pad) {
          pt.y = height + pad;
          pt.x = Math.random() * width;
        }

        if (reveal <= 0.01) continue;

        // Keep foreground petals subtly translucent so text stays effortlessly crisp
        const baseAlpha = (isDawn ? 0.42 : 0.48) * (0.55 + pt.depth * 0.45) * reveal;
        const flipScale = 0.32 + Math.abs(Math.cos(pt.flip)) * 0.68;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.scale(sizeScale * pt.depth, sizeScale * pt.depth * flipScale);
        drawNotchedPetal(ctx, pt.size, isDawn, baseAlpha);
        ctx.restore();
      }
    }

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [progressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25] h-full w-full"
    />
  );
}
