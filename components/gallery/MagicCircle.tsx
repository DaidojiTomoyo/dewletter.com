"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { COLORS, drawSpark, type Spark } from "@/components/WandCursor";
import {
  CLOW_CRESCENT_PATH,
  CLOW_MEDALLION_RADIUS,
  CLOW_MEDALLIONS,
  CLOW_MOON_HALO,
  CLOW_PANEL_HALF_GAP_DEG,
  CLOW_R_INNER_IN,
  CLOW_R_INNER_OUT,
  CLOW_R_OUTER_1,
  CLOW_R_OUTER_2,
  CLOW_R_PANEL_BOX_IN,
  CLOW_R_PANEL_BOX_OUT,
  CLOW_R_PANEL_OUT_RING,
  CLOW_R_SHORT_BEAM_END,
  CLOW_R_STAR_RING,
  CLOW_R_SUN_IN,
  CLOW_R_SUN_OUT,
  CLOW_SQ0_OVER_SQ2_PATCHES,
  CLOW_SQ_D_IN,
  CLOW_SQ_D_OUT,
  CLOW_TRIANGLE_GLYPHS_PATH,
  CLOW_WAVY_RAY_OUTLINE,
  CLOW_WAVY_RAY_VEIN,
  CLOW_WEDGE_SPELLS_PATH,
} from "@/components/gallery/clowCircleData";

/* --------------------------------------------------------------------------
   Cardcaptor Sakura — Canonical 1:1 CLAMP Clow Magic Circle (库洛魔法阵)
   Native coordinate space: viewBox="-450 -450 900 900" (1 unit = 1px of
   CLAMP's 900x900 canonical line art, centered at (0, 0), tilt -4.0 deg):
     - Sun core (r <= 214.65): empty double solar disk + 6 wide straight
       faceted rays + 6 bisected wavy flame rays + 12 long & 24 short
       parallel double-line beams (48-fold 7.5° sunburst)
     - Star & Arcane Sanctum (r = 214.65..332.1): inner double circle +
       3 Borromean over/under woven double-line ribbon squares (sq1 > sq0 >
       sq2 > sq1) + traced CLAMP triangle sigils & outer concave-wedge spells
     - Outer Astrolabe & Seals (r = 332.1..380.75): 24 curved double-bordered
       inset panels + outer double circle + 4 seal-script 東南西北 medallions
     - Lunar Sanctum (z-top): offset double-ring Moon Halo (opaque annulus,
       transparent interior) + exact two-circle asymmetric Crescent Moon
   Driven imperatively via `update(t)` from Gallery's rAF loop (0 re-renders).
   -------------------------------------------------------------------------- */

export interface MagicCircleHandle {
  update: (t: number) => void;
  hide: () => void;
}

const UNSEAL = 1.82;
const CIRCLE_END = 2.68;
const BG = "#0a0a09";
const GOLD = "#efc97a";
const GOLD_BRIGHT = "#fff2ce";
const SPARK_COLORS = [...COLORS, GOLD];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const rad = (deg: number) => (deg * Math.PI) / 180;
const pt = (r: number, deg: number): [number, number] => [
  +(Math.cos(rad(deg)) * r).toFixed(2),
  +(Math.sin(rad(deg)) * r).toFixed(2),
];

function annulusPath(cx: number, cy: number, rOut: number, rIn: number): string {
  const c = (r: number) =>
    `M${(cx - r).toFixed(2)} ${cy.toFixed(2)} A${r} ${r} 0 1 0 ${(cx + r).toFixed(2)} ${cy.toFixed(2)} A${r} ${r} 0 1 0 ${(cx - r).toFixed(2)} ${cy.toFixed(2)} Z`;
  return `${c(rOut)} ${c(rIn)}`;
}

// ---- Precomputed deterministic 1:1 SVG primitives ----

// 1) Central Sun (48-fold 7.5° cadence)
const SHORT_BEAM_ANGLES = Array.from({ length: 24 }, (_, k) => 3.5 + k * 15);
const LONG_BEAM_ANGLES = Array.from({ length: 12 }, (_, k) => 11 + k * 30);
const WAVY_RAY_ANGLES = Array.from({ length: 6 }, (_, k) => 26 + k * 60);
const STRAIGHT_RAY_ANGLES = Array.from({ length: 6 }, (_, k) => -4 + k * 60);

const STRAIGHT_BASE_X = +(CLOW_R_SUN_OUT * Math.cos(Math.PI / 6)).toFixed(2);
const STRAIGHT_BASE_Y = +(CLOW_R_SUN_OUT * Math.sin(Math.PI / 6)).toFixed(2);
const STRAIGHT_RAY_POLY = `${STRAIGHT_BASE_X},${-STRAIGHT_BASE_Y} ${CLOW_R_INNER_IN},0 ${STRAIGHT_BASE_X},${STRAIGHT_BASE_Y}`;

// 2) Inner Double Ring & 3 Borromean Woven Ribbon Squares
const INNER_ANNULUS_PATH = annulusPath(0, 0, CLOW_R_INNER_OUT, CLOW_R_INNER_IN);

const SQUARE_RIBBONS = [0, 1, 2].map((sqIdx) => {
  const verts = (dPerp: number) => {
    const rv = dPerp * Math.SQRT2;
    return [0, 1, 2, 3].map((j) => pt(rv, 56 + 30 * sqIdx + 90 * j));
  };
  const outV = verts(CLOW_SQ_D_OUT);
  const inV = verts(CLOW_SQ_D_IN);
  const toPoints = (v: [number, number][]) => v.map(([x, y]) => `${x},${y}`).join(" ");
  const toPath = (v: [number, number][]) => `M${v[0][0]} ${v[0][1]} L${v[1][0]} ${v[1][1]} L${v[2][0]} ${v[2][1]} L${v[3][0]} ${v[3][1]} Z`;
  return {
    bandPath: `${toPath(outV)} ${toPath(inV)}`,
    outerPoints: toPoints(outV),
    innerPoints: toPoints(inV),
  };
});

// 3) Outer 24 Inset Curved Double-Bordered Panels
const OUTER_PANELS = Array.from({ length: 24 }, (_, m) => {
  const a0 = 11 + 15 * m + CLOW_PANEL_HALF_GAP_DEG;
  const a1 = 11 + 15 * (m + 1) - CLOW_PANEL_HALF_GAP_DEG;
  const [ox0, oy0] = pt(CLOW_R_PANEL_BOX_OUT, a0);
  const [ox1, oy1] = pt(CLOW_R_PANEL_BOX_OUT, a1);
  const [ix1, iy1] = pt(CLOW_R_PANEL_BOX_IN, a1);
  const [ix0, iy0] = pt(CLOW_R_PANEL_BOX_IN, a0);
  return `M${ox0} ${oy0} A${CLOW_R_PANEL_BOX_OUT} ${CLOW_R_PANEL_BOX_OUT} 0 0 1 ${ox1} ${oy1} L${ix1} ${iy1} A${CLOW_R_PANEL_BOX_IN} ${CLOW_R_PANEL_BOX_IN} 0 0 0 ${ix0} ${iy0} Z`;
});

// 4) Moon Halo Double Ring Annulus
const MOON_HALO_ANNULUS_PATH = annulusPath(
  CLOW_MOON_HALO.cx,
  CLOW_MOON_HALO.cy,
  CLOW_MOON_HALO.rOut,
  CLOW_MOON_HALO.rIn,
);

function SquareRibbon({ index }: { index: number }) {
  const sq = SQUARE_RIBBONS[index];
  return (
    <g>
      <path d={sq.bandPath} fill={BG} fillRule="evenodd" stroke="none" />
      <polygon points={sq.outerPoints} fill="none" stroke={GOLD} strokeWidth={2.2} pathLength={1} />
      <polygon points={sq.innerPoints} fill="none" stroke={GOLD} strokeWidth={2.2} pathLength={1} />
    </g>
  );
}

export function MagicCircle({ ref }: { ref?: Ref<MagicCircleHandle> }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const svgWrapRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);

  const masterRef = useRef<SVGGElement>(null);
  const sunRef = useRef<SVGGElement>(null);
  const starRef = useRef<SVGGElement>(null);
  const starGlyphsRef = useRef<SVGGElement>(null);
  const outerRef = useRef<SVGGElement>(null);
  const outerGlyphsRef = useRef<SVGGElement>(null);
  const moonRef = useRef<SVGGElement>(null);

  const stateRef = useRef({
    sparks: [] as Spark[],
    bursted: false,
    W: 0,
    H: 0,
    ctx: null as CanvasRenderingContext2D | null,
  });

  useEffect(() => {
    const cv = fxRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    stateRef.current.ctx = ctx;

    const resize = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio, 2);
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      stateRef.current.W = W;
      stateRef.current.H = H;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      hide() {
        if (wrapRef.current) wrapRef.current.style.display = "none";
        const st = stateRef.current;
        st.sparks.length = 0;
        st.ctx?.clearRect(0, 0, st.W, st.H);
      },
      update(t: number) {
        const wrap = wrapRef.current;
        const svgWrap = svgWrapRef.current;
        const glow = glowRef.current;
        if (!wrap || !svgWrap) return;
        wrap.style.display = "flex";

        const st = stateRef.current;
        const { ctx, W, H, sparks } = st;

        // Master seal rotation: eases smoothly from -24° -> 0° by t=1.40s,
        // then applies gentle 0° -> +5° charge torque right into UNSEAL (1.82s).
        let masterDeg = 0;
        if (t < 1.4) {
          masterDeg = lerp(-24, 0, easeOutCubic(clamp(t / 1.4)));
        } else if (t < UNSEAL) {
          const u = clamp((t - 1.4) / (UNSEAL - 1.4));
          masterDeg = 5 * u * u;
        } else {
          const u = clamp((t - UNSEAL) / (CIRCLE_END - UNSEAL));
          masterDeg = 5 + 14 * easeOutCubic(u);
        }
        masterRef.current?.setAttribute("transform", `rotate(${masterDeg.toFixed(2)})`);

        // Per-layer self-drawing + occluder fill ramp + counter-rotation locking into 0°
        const applyLayer = (
          g: SVGGElement | null,
          drawStart: number,
          drawDur: number,
          rotStart: number,
          rotDur: number,
          startAngleDeg: number,
        ) => {
          if (!g) return;
          const uDraw = clamp((t - drawStart) / drawDur);
          const euDraw = easeOutCubic(uDraw);
          g.style.strokeDashoffset = String(1 - euDraw);
          g.style.opacity = String(clamp(uDraw * 2.4));
          g.style.fillOpacity = String(clamp(uDraw * 2.2));
          if (startAngleDeg !== 0) {
            const uRot = clamp((t - rotStart) / rotDur);
            const deg = startAngleDeg * (1 - easeOutCubic(uRot));
            g.setAttribute("transform", `rotate(${deg.toFixed(2)})`);
          }
        };

        // Sun (100% 360°-complete) counter-rotates +72° -> 0° into exact lock
        applyLayer(sunRef.current, 0.0, 0.55, 0.0, 1.34, 72);
        // Star & arcane sanctum stays at 0° relative to master (paired with Moon)
        applyLayer(starRef.current, 0.16, 0.62, 0.0, 1.0, 0);
        if (starGlyphsRef.current) {
          starGlyphsRef.current.style.opacity = String(easeOutCubic(clamp((t - 0.34) / 0.48)));
        }
        // Outer astrolabe & 東南西北 (100% 360°-complete) counter-rotates -54° -> 0° into lock
        applyLayer(outerRef.current, 0.28, 0.60, 0.14, 1.24, -54);
        if (outerGlyphsRef.current) {
          outerGlyphsRef.current.style.opacity = String(easeOutCubic(clamp((t - 0.44) / 0.48)));
        }
        // Lunar sanctum (z-top) stays at 0° relative to master & locks seamlessly over 236°
        applyLayer(moonRef.current, 0.40, 0.55, 0.0, 1.0, 0);

        // Container scale, opacity & golden-amber bloom
        let sc = 1;
        let op = 1;
        let glowOp = 0.25;
        let glowScale = 1;

        if (t < 1.32) {
          const u = clamp(t / 1.32);
          sc = lerp(0.86, 1, easeOutCubic(u));
          op = clamp(t / 0.22);
          glowOp = lerp(0.06, 0.44, u);
          glowScale = lerp(0.72, 1.0, u);
        } else if (t < UNSEAL) {
          const u = clamp((t - 1.32) / (UNSEAL - 1.32));
          sc = 1 - 0.045 * Math.sin(Math.PI * u) + 0.035 * u * u;
          op = 1;
          glowOp = lerp(0.44, 0.96, u * u);
          glowScale = lerp(1.0, 1.24, u);
        } else {
          const u = clamp((t - UNSEAL) / (CIRCLE_END - UNSEAL));
          const eu = easeOutCubic(u);
          sc = lerp(1.035, 2.45, eu);
          op = Math.pow(1 - u, 1.65);
          glowOp = Math.pow(1 - clamp((t - UNSEAL) / 0.65), 1.8);
          glowScale = lerp(1.24, 2.4, eu);
        }

        svgWrap.style.transform = `scale(${sc.toFixed(4)})`;
        svgWrap.style.opacity = String(op);
        if (glow) {
          glow.style.opacity = String(glowOp);
          glow.style.transform = `scale(${glowScale.toFixed(4)})`;
        }

        // ---- Starlight motes & UNSEAL shockwave on 2D canvas ----
        if (ctx && W > 0 && H > 0) {
          const cx = W / 2;
          const cy = H / 2;
          const circleR = Math.min(600, Math.min(W, H) * 0.82) * 0.425;

          if (t > 0.08 && t < UNSEAL) {
            const ringR = circleR * lerp(0.28, 0.98, clamp(t / 1.25));
            for (let k = 0; k < 2; k++) {
              const a = Math.random() * Math.PI * 2;
              const rr = ringR * (0.86 + Math.random() * 0.2);
              const sp = 0.35 + Math.random() * 0.9;
              sparks.push({
                x: cx + Math.cos(a) * rr,
                y: cy + Math.sin(a) * rr,
                vx: Math.cos(a) * sp * 0.7,
                vy: Math.sin(a) * sp * 0.7 - 0.45,
                life: 0,
                max: 34 + Math.random() * 34,
                size: 2.2 + Math.random() * 4.0,
                color: SPARK_COLORS[(Math.random() * SPARK_COLORS.length) | 0],
                rot: Math.random() * Math.PI,
              });
            }
          }

          if (t >= UNSEAL && !st.bursted) {
            st.bursted = true;
            for (let k = 0; k < 56; k++) {
              const a = (k / 56) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
              const sp = 2.4 + Math.random() * 6.8;
              sparks.push({
                x: cx + Math.cos(a) * (12 + Math.random() * 45),
                y: cy + Math.sin(a) * (12 + Math.random() * 45),
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                life: 0,
                max: 42 + Math.random() * 38,
                size: 3.5 + Math.random() * 6.5,
                color: SPARK_COLORS[(Math.random() * SPARK_COLORS.length) | 0],
                rot: Math.random() * Math.PI,
              });
            }
          }

          ctx.clearRect(0, 0, W, H);
          ctx.globalCompositeOperation = "lighter";

          if (t >= UNSEAL && t < UNSEAL + 0.72) {
            const su = clamp((t - UNSEAL) / 0.72);
            const seu = easeOutCubic(su);
            const maxR = Math.hypot(W, H) * 0.52;
            const r1 = lerp(24, maxR, seu);
            const r2 = lerp(12, maxR * 0.76, seu);
            const a1 = Math.pow(1 - su, 1.8) * 0.75;
            ctx.save();
            ctx.strokeStyle = `rgba(246, 212, 134, ${a1.toFixed(3)})`;
            ctx.lineWidth = lerp(2.6, 0.5, seu);
            ctx.beginPath();
            ctx.arc(cx, cy, r1, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = `rgba(255, 195, 216, ${(a1 * 0.55).toFixed(3)})`;
            ctx.lineWidth = lerp(1.5, 0.4, seu);
            ctx.beginPath();
            ctx.arc(cx, cy, r2, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i];
            sp.life += 1;
            if (sp.life >= sp.max) {
              sparks.splice(i, 1);
              continue;
            }
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.vx *= 0.965;
            sp.vy *= 0.965;
            sp.rot += 0.035;
            drawSpark(ctx, sp);
          }
          ctx.globalCompositeOperation = "source-over";
        }
      },
    }),
    [],
  );

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center overflow-hidden"
      style={{ display: "none" }}
    >
      {/* Ambient golden-amber aura */}
      <div
        ref={glowRef}
        className="absolute rounded-full opacity-0 will-change-transform"
        style={{
          width: "min(650px, 88vmin)",
          height: "min(650px, 88vmin)",
          background:
            "radial-gradient(circle, rgba(255,232,175,0.28) 0%, rgba(239,192,110,0.13) 34%, rgba(243,172,198,0.06) 58%, transparent 74%)",
        }}
      />

      {/* Canonical 1:1 CLAMP Clow Magic Circle SVG (900x900 native coordinate frame) */}
      <div
        ref={svgWrapRef}
        className="relative will-change-transform"
        style={{
          width: "min(600px, 82vmin)",
          height: "min(600px, 82vmin)",
          opacity: 0,
          filter:
            "drop-shadow(0 0 8px rgba(246,205,120,0.52)) drop-shadow(0 0 22px rgba(235,155,110,0.24))",
        }}
      >
        <svg viewBox="-450 -450 900 900" className="h-full w-full overflow-visible" fill="none">
          <g ref={masterRef}>
            {/* ---- Layer 1: Central Sun (r <= 214.65) ---- */}
            <g
              ref={sunRef}
              stroke={GOLD}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1"
              strokeDashoffset="1"
              style={{ opacity: 0, fillOpacity: 0 }}
            >
              {/* 1a. 24 Short Parallel Double-Line Beams (3.5° + 15°·k) */}
              {SHORT_BEAM_ANGLES.map((deg) => (
                <rect
                  key={`sb-${deg}`}
                  x={CLOW_R_SUN_OUT}
                  y={-2}
                  width={CLOW_R_SHORT_BEAM_END - CLOW_R_SUN_OUT}
                  height={4}
                  transform={`rotate(${deg})`}
                  fill={BG}
                  stroke={GOLD}
                  strokeWidth={1.75}
                  pathLength={1}
                />
              ))}

              {/* 1b. 12 Long Parallel Double-Line Beams (11° + 30°·k, reaching r=214.65) */}
              {LONG_BEAM_ANGLES.map((deg) => (
                <rect
                  key={`lb-${deg}`}
                  x={CLOW_R_SUN_OUT}
                  y={-2}
                  width={CLOW_R_INNER_IN - CLOW_R_SUN_OUT}
                  height={4}
                  transform={`rotate(${deg})`}
                  fill={BG}
                  stroke={GOLD}
                  strokeWidth={1.85}
                  pathLength={1}
                />
              ))}

              {/* 1c. 6 Bisected Wavy Flame Rays (26° + 60°·k) */}
              {WAVY_RAY_ANGLES.map((deg) => (
                <g key={`wr-${deg}`} transform={`rotate(${deg})`}>
                  <path d={CLOW_WAVY_RAY_OUTLINE} fill={BG} stroke={GOLD} strokeWidth={2.2} pathLength={1} />
                  <path d={CLOW_WAVY_RAY_VEIN} fill="none" stroke={GOLD} strokeWidth={1.9} pathLength={1} />
                </g>
              ))}

              {/* 1d. 6 Wide Faceted Straight Triangular Rays (-4° + 60°·k, OVER wavy rays) */}
              {STRAIGHT_RAY_ANGLES.map((deg) => (
                <g key={`sr-${deg}`} transform={`rotate(${deg})`}>
                  <polygon points={STRAIGHT_RAY_POLY} fill={BG} stroke={GOLD} strokeWidth={2.2} pathLength={1} />
                  <line
                    x1={CLOW_R_SUN_OUT}
                    y1={0}
                    x2={CLOW_R_INNER_IN}
                    y2={0}
                    stroke={GOLD}
                    strokeWidth={2.0}
                    pathLength={1}
                  />
                </g>
              ))}

              {/* 1e. Empty Central Solar Double Disk (r=91.2, r=83.0) */}
              <circle cx={0} cy={0} r={CLOW_R_SUN_OUT} fill={BG} stroke={GOLD} strokeWidth={2.3} pathLength={1} />
              <circle cx={0} cy={0} r={CLOW_R_SUN_IN} fill="none" stroke={GOLD} strokeWidth={2.2} pathLength={1} />
            </g>

            {/* ---- Layer 2: Inner Double Ring, 3 Borromean Woven Squares & Arcane Glyphs ---- */}
            <g
              ref={starRef}
              stroke={GOLD}
              strokeLinecap="round"
              strokeLinejoin="miter"
              strokeDasharray="1"
              strokeDashoffset="1"
              style={{ opacity: 0, fillOpacity: 0 }}
            >
              <defs>
                <clipPath id="clow-sq0-over-sq2">
                  {CLOW_SQ0_OVER_SQ2_PATCHES.map((p, i) => (
                    <circle key={i} cx={p.cx} cy={p.cy} r={p.r} />
                  ))}
                </clipPath>
              </defs>

              {/* Inner Double Ring (opaque annulus so sun ray tips terminate crisply) */}
              <path d={INNER_ANNULUS_PATH} fill={BG} fillRule="evenodd" stroke="none" />
              <circle cx={0} cy={0} r={CLOW_R_INNER_IN} fill="none" stroke={GOLD} strokeWidth={2.2} pathLength={1} />
              <circle cx={0} cy={0} r={CLOW_R_INNER_OUT} fill="none" stroke={GOLD} strokeWidth={2.2} pathLength={1} />

              {/* Traced CLAMP Inner Triangle Arcane Sigils & Outer Concave-Wedge Cursive Spells */}
              <g ref={starGlyphsRef} style={{ opacity: 0 }}>
                <path d={CLOW_TRIANGLE_GLYPHS_PATH} fill={GOLD_BRIGHT} fillRule="evenodd" stroke="none" />
                <path d={CLOW_WEDGE_SPELLS_PATH} fill={GOLD_BRIGHT} fillRule="evenodd" stroke="none" />
              </g>

              {/* 3 Interlocking Double-Line Squares with Exact Borromean Weave (sq1 > sq0 > sq2 > sq1) */}
              <SquareRibbon index={0} />
              <SquareRibbon index={1} />
              <SquareRibbon index={2} />
              <g clipPath="url(#clow-sq0-over-sq2)">
                <SquareRibbon index={0} />
              </g>
            </g>

            {/* ---- Layer 3: Outer Perimeter, 24 Curved Double-Bordered Panels & 東南西北 ---- */}
            <g
              ref={outerRef}
              stroke={GOLD}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1"
              strokeDashoffset="1"
              style={{ opacity: 0, fillOpacity: 0 }}
            >
              <circle cx={0} cy={0} r={CLOW_R_STAR_RING} fill="none" stroke={GOLD} strokeWidth={2.2} pathLength={1} />
              <circle cx={0} cy={0} r={CLOW_R_PANEL_OUT_RING} fill="none" stroke={GOLD} strokeWidth={2.2} pathLength={1} />
              <circle cx={0} cy={0} r={CLOW_R_OUTER_2} fill="none" stroke={GOLD} strokeWidth={2.2} pathLength={1} />
              <circle cx={0} cy={0} r={CLOW_R_OUTER_1} fill="none" stroke={GOLD} strokeWidth={2.4} pathLength={1} />

              {/* 24 Curved Double-Bordered Inset Panels */}
              {OUTER_PANELS.map((d, i) => (
                <path key={i} d={d} fill="none" stroke={GOLD} strokeWidth={1.9} pathLength={1} />
              ))}

              {/* 4 Cardinal Seal Medallions (西, 北, 東, 南) */}
              {CLOW_MEDALLIONS.map((med) => (
                <circle
                  key={`med-${med.id}`}
                  cx={med.cx}
                  cy={med.cy}
                  r={CLOW_MEDALLION_RADIUS}
                  fill={BG}
                  stroke={GOLD}
                  strokeWidth={2.2}
                  pathLength={1}
                />
              ))}

              {/* Traced CLAMP Seal-Script Calligraphic Glyphs */}
              <g ref={outerGlyphsRef} style={{ opacity: 0 }}>
                {CLOW_MEDALLIONS.map((med) => (
                  <path key={`kanji-${med.id}`} d={med.glyphPath} fill={GOLD_BRIGHT} fillRule="evenodd" stroke="none" />
                ))}
              </g>
            </g>

            {/* ---- Layer 4 (Z-Top): Offset Lunar Halo Double Ring & Asymmetric Crescent Moon ---- */}
            <g
              ref={moonRef}
              stroke={GOLD}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1"
              strokeDashoffset="1"
              style={{ opacity: 0, fillOpacity: 0 }}
            >
              {/* Opaque Moon Halo Annulus (interior r < 131.45 stays 100% transparent!) */}
              <path d={MOON_HALO_ANNULUS_PATH} fill={BG} fillRule="evenodd" stroke="none" />
              <circle
                cx={CLOW_MOON_HALO.cx}
                cy={CLOW_MOON_HALO.cy}
                r={CLOW_MOON_HALO.rOut}
                fill="none"
                stroke={GOLD}
                strokeWidth={2.3}
                pathLength={1}
              />
              <circle
                cx={CLOW_MOON_HALO.cx}
                cy={CLOW_MOON_HALO.cy}
                r={CLOW_MOON_HALO.rIn}
                fill="none"
                stroke={GOLD}
                strokeWidth={2.2}
                pathLength={1}
              />

              {/* Opaque Asymmetric Crescent Moon (occludes underlying lines cleanly + subtle ivory-gold wash) */}
              <path d={CLOW_CRESCENT_PATH} fill={BG} stroke="none" />
              <path d={CLOW_CRESCENT_PATH} fill="rgba(239,201,122,0.06)" stroke={GOLD} strokeWidth={2.3} pathLength={1} />
            </g>
          </g>
        </svg>
      </div>

      {/* Additive starlight & shockwave overlay */}
      <canvas ref={fxRef} className="pointer-events-none fixed left-0 top-0" />
    </div>
  );
}
