"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import type { SakuraAtmosphere } from "@/lib/i18n";
import type { BreezeBurstEvent } from "@/components/site/SiteExperienceContext";

interface SakuraForegroundPetalsProps {
  progressRef: MutableRefObject<number>;
  breezeRef: MutableRefObject<BreezeBurstEvent>;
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

interface BurstPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  flip: number;
  vflip: number;
  age: number;
  life: number;
}

interface WaterRipple {
  x: number;
  y: number;
  age: number;
  life: number;
  maxRadius: number;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Lightweight 2D Canvas foreground petal plane (z-25) creating 3-plane parallax
 * depth plus interactive click-burst sakura ripples when clicking open canvas space.
 */
export function SakuraForegroundPetals({
  progressRef,
  breezeRef,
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

    const PETAL_COUNT = 24;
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
        vx: 24 + rand() * 42,
        vy: 30 + rand() * 48,
        size: 6 + rand() * 8.5,
        rot: rand() * Math.PI * 2,
        vrot: (rand() - 0.5) * 1.8,
        flip: rand() * Math.PI * 2,
        vflip: 1.2 + rand() * 2.0,
        depth: 0.45 + rand() * 0.55,
        phase: rand() * Math.PI * 2,
        threshold: idx < 4 ? 0 : 0.05 + ((idx - 4) / (PETAL_COUNT - 4)) * 0.8,
      })
    );

    const burstPetals: BurstPetal[] = [];
    const ripples: WaterRipple[] = [];
    let lastBreezeSeq = breezeRef.current.seq;

    let smoothP = clamp01(progressRef.current);
    let windGust = 0;
    let signedGust = 0;
    let lastTime = performance.now();
    let rafId = 0;

    function spawnBurst(nx: number, ny: number) {
      const cx = nx * width;
      const cy = ny * height;

      ripples.push({
        x: cx,
        y: cy,
        age: 0,
        life: 0.9,
        maxRadius: width < 768 ? 64 : 88,
      });

      const count = 11;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 55 + Math.random() * 115;
        burstPetals.push({
          x: cx + Math.cos(angle) * 6,
          y: cy + Math.sin(angle) * 6,
          vx: Math.cos(angle) * speed + 28,
          vy: Math.sin(angle) * speed - 18,
          size: 5.5 + Math.random() * 6.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 3.8,
          flip: Math.random() * Math.PI * 2,
          vflip: 2.2 + Math.random() * 2.4,
          age: 0,
          life: 1.85 + Math.random() * 1.15,
        });
      }

      if (burstPetals.length > 64) {
        burstPetals.splice(0, burstPetals.length - 64);
      }
      if (ripples.length > 6) {
        ripples.splice(0, ripples.length - 6);
      }
    }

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
        grad.addColorStop(0, `rgba(255, 232, 240, ${alpha * 0.94})`);
        grad.addColorStop(0.62, `rgba(226, 134, 168, ${alpha * 0.86})`);
        grad.addColorStop(1, `rgba(176, 76, 114, ${alpha * 0.82})`);
      } else {
        grad.addColorStop(0, `rgba(255, 245, 249, ${alpha * 0.94})`);
        grad.addColorStop(0.6, `rgba(247, 198, 218, ${alpha * 0.84})`);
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

      if (breezeRef.current.seq !== lastBreezeSeq) {
        lastBreezeSeq = breezeRef.current.seq;
        spawnBurst(breezeRef.current.nx, breezeRef.current.ny);
      }

      const targetP = clamp01(progressRef.current);
      const deltaP = targetP - smoothP;
      smoothP += deltaP * 0.09;

      const rawImpulse = Math.min(1.15, Math.abs(deltaP) * 11);
      windGust += (rawImpulse - windGust) * (rawImpulse > windGust ? 0.15 : 0.055);
      const targetSigned = Math.max(-0.9, Math.min(0.9, deltaP * 10));
      signedGust += (targetSigned - signedGust) * 0.09;

      const isDawn = atmosphereRef.current === "dawn";

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Expanding Gossamer Dew Ripples on click
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.age += dt;
        if (rp.age >= rp.life) {
          ripples.splice(i, 1);
          continue;
        }
        const t = rp.age / rp.life;
        const easeOut = 1 - Math.pow(1 - t, 3);
        const radius = 6 + rp.maxRadius * easeOut;
        const alpha = (1 - t) * (isDawn ? 0.34 : 0.38);

        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = isDawn
          ? `rgba(156, 56, 88, ${alpha})`
          : `rgba(244, 189, 208, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // 2. Ambient Foreground Petals
      const activeLevel = clamp01(smoothP * 1.12 + windGust * 0.22);

      for (let i = 0; i < petals.length; i += 1) {
        const pt = petals[i];
        const reveal =
          pt.threshold === 0
            ? 1
            : smoothstep(pt.threshold - 0.05, pt.threshold + 0.12, activeLevel);

        const speedMult = 0.58 + smoothP * 0.54 + windGust * 1.0;
        pt.x +=
          (pt.vx * speedMult +
            Math.sin(elapsed * 0.95 + pt.phase) * 18 +
            signedGust * 58 * pt.depth) *
          dt;
        pt.y +=
          (pt.vy * (0.58 + smoothP * 0.44 + windGust * 0.68) +
            Math.cos(elapsed * 0.8 + pt.phase) * 11 -
            signedGust * 24 * pt.depth) *
          dt;
        pt.rot += (pt.vrot + signedGust * 1.35) * dt;
        pt.flip += pt.vflip * (1 + windGust * 0.85) * dt;

        const pad = 34;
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

        const baseAlpha = (isDawn ? 0.4 : 0.44) * (0.55 + pt.depth * 0.45) * reveal;
        const flipScale = 0.32 + Math.abs(Math.cos(pt.flip)) * 0.68;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.scale(pt.depth, pt.depth * flipScale);
        drawNotchedPetal(ctx, pt.size, isDawn, baseAlpha);
        ctx.restore();
      }

      // 3. Interactive Click-Burst Petals
      for (let i = burstPetals.length - 1; i >= 0; i -= 1) {
        const bp = burstPetals[i];
        bp.age += dt;
        if (bp.age >= bp.life) {
          burstPetals.splice(i, 1);
          continue;
        }
        const drag = Math.exp(-dt * 1.45);
        bp.vx = bp.vx * drag + 16 * dt;
        bp.vy = bp.vy * drag + 52 * dt;
        bp.x += bp.vx * dt;
        bp.y += bp.vy * dt;
        bp.rot += bp.vrot * dt;
        bp.flip += bp.vflip * dt;

        const t = bp.age / bp.life;
        const fadeIn = smoothstep(0, 0.1, t);
        const fadeOut = 1 - smoothstep(0.55, 1, t);
        const alpha = (isDawn ? 0.72 : 0.78) * fadeIn * fadeOut;
        const flipScale = 0.3 + Math.abs(Math.cos(bp.flip)) * 0.7;

        ctx.save();
        ctx.translate(bp.x, bp.y);
        ctx.rotate(bp.rot);
        ctx.scale(1, flipScale);
        drawNotchedPetal(ctx, bp.size, isDawn, alpha);
        ctx.restore();
      }
    }

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [progressRef, breezeRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25] h-full w-full"
    />
  );
}
