"use client";

import { useEffect, useRef, useState } from "react";
import { useView } from "@/components/ViewContext";
import { FocusView, type Rect } from "@/components/gallery/FocusView";
import { Scramble } from "@/components/ui/Scramble";
import { EdgeBlur } from "@/components/gallery/EdgeBlur";
import { MagicCircle, type MagicCircleHandle } from "@/components/gallery/MagicCircle";
import { SHOTS } from "@/lib/site";

/* --------------------------------------------------------------------------
   An endlessly wrapping plane of images that drifts on its own when idle.
   On first load per session, the Clow Magic Circle draws itself in golden
   light, charges, and breaks open at t = 1.82s — unsealing all 24 cards
   along a graceful spiral vortex into their canvas positions.
   -------------------------------------------------------------------------- */

const N = SHOTS.length;
const COLS = 6;
const ROWS = Math.ceil(N / COLS);

const UNSEAL = 1.82;
const SCATTER_DUR = 1.15;
const SCATTER_STAGGER = 0.016;
const INTRO_END = UNSEAL + (N - 1) * SCATTER_STAGGER + SCATTER_DUR; // ~3.34s

function rand(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mod = (a: number, n: number) => ((a % n) + n) % n;

interface Layout {
  vw: number;
  vh: number;
  W: number;
  H: number;
  pad: number;
  cx: number[];
  cy: number[];
  cw: number[];
}

function computeLayout(vw: number, vh: number): Layout {
  const mobile = vw < 640;
  const base = Math.min(300, Math.max(mobile ? 120 : 150, vw * (mobile ? 0.34 : 0.155)));
  const cellW = base * 1.85;
  const cellH = base * 1.2;
  const pad = base * 1.4;
  const W = Math.max(COLS * cellW, vw + pad + 40);
  const H = Math.max(ROWS * cellH, vh + base + 60);
  const cw0 = W / COLS;
  const ch0 = H / ROWS;
  const cx: number[] = [];
  const cy: number[] = [];
  const cw: number[] = [];
  for (let i = 0; i < N; i++) {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const w = base * (0.72 + rand(i, 1) * 0.6);
    const h = w / SHOTS[i].ratio;
    const ox = (row % 2) * cw0 * 0.45;
    cx.push(col * cw0 + ox + rand(i, 2) * Math.max(0, cw0 - w) * 0.8);
    cy.push(row * ch0 + rand(i, 3) * Math.max(0, ch0 - h) * 0.85);
    cw.push(w);
  }
  return { vw, vh, W, H, pad, cx, cy, cw };
}

export function Gallery() {
  const { focus, setFocus, introDone, setIntroDone } = useView();
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const circleRef = useRef<MagicCircleHandle>(null);
  const coords = useRef<HTMLSpanElement>(null);
  const cur = useRef<Rect[]>(SHOTS.map(() => ({ x: 0, y: 0, w: 0, h: 0 })));
  const api = useRef<{ getRect: (i: number) => Rect | null } | null>(null);
  const focusRef = useRef<number | null>(null);
  const hiddenRef = useRef<number | null>(null);
  const introDoneRef = useRef(introDone);
  const [origin, setOrigin] = useState<Rect | null>(null);
  const [hidden, setHidden] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);
  useEffect(() => {
    hiddenRef.current = hidden;
  }, [hidden]);
  useEffect(() => {
    introDoneRef.current = introDone;
  }, [introDone]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("stage");
    const el = stage.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let L = computeLayout(window.innerWidth, window.innerHeight);
    const off = { tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0 };
    let speed = 0;

    const canvasRect = (i: number): Rect => {
      const w = L.cw[i];
      const h = w / SHOTS[i].ratio;
      const x = mod(L.cx[i] + off.x + L.pad, L.W) - L.pad;
      const y = mod(L.cy[i] + off.y + L.pad * 0.6, L.H) - L.pad * 0.6;
      return { x, y, w, h };
    };

    // Unseal order: inner ring around viewport center unseals first, outer ring follows
    const computeRank = () => {
      const cx0 = L.vw / 2;
      const cy0 = L.vh / 2;
      const dists = SHOTS.map((_, i) => {
        const r = canvasRect(i);
        return { i, d: Math.hypot(r.x + r.w / 2 - cx0, r.y + r.h / 2 - cy0) };
      });
      dists.sort((a, b) => a.d - b.d);
      const out = new Array<number>(N);
      dists.forEach((entry, order) => {
        out[entry.i] = order;
      });
      return out;
    };
    let rank = computeRank();

    const shouldPlay = !introDoneRef.current && !reduce;
    let intro = shouldPlay;
    let released = !shouldPlay;
    let startTime: number | null = null;

    if (!shouldPlay) {
      circleRef.current?.hide();
      if (!introDoneRef.current) setIntroDone(true);
    }

    api.current = {
      getRect: (i) => {
        const r = cur.current[i];
        if (r.x + r.w < 0 || r.x > L.vw || r.y + r.h < 0 || r.y > L.vh) return null;
        return { ...r };
      },
    };

    // ---- input ----
    let down = false;
    let moved = 0;
    let last = { x: 0, y: 0, t: 0 };
    let pressIndex: number | null = null;

    const onDown = (e: PointerEvent) => {
      if (focusRef.current !== null || intro) return;
      down = true;
      moved = 0;
      last = { x: e.clientX, y: e.clientY, t: performance.now() };
      off.vx = off.vy = 0;
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-index]");
      pressIndex = t ? Number(t.dataset.index) : null;
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      const now = performance.now();
      const dt = Math.max(1, now - last.t);
      moved += Math.abs(dx) + Math.abs(dy);
      if (!intro) {
        off.tx += dx * 1.15;
        off.ty += dy * 1.15;
        off.vx = (dx / dt) * 16;
        off.vy = (dy / dt) * 16;
      }
      last = { x: e.clientX, y: e.clientY, t: now };
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      el.releasePointerCapture?.(e.pointerId);
      if (moved < 6 && pressIndex !== null && !intro) {
        const i = pressIndex;
        setOrigin({ ...cur.current[i] });
        setHidden(i);
        setFocus(i);
        return;
      }
      if (performance.now() - last.t < 80) {
        off.tx += off.vx * 14;
        off.ty += off.vy * 14;
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (focusRef.current !== null || intro) return;
      const k = e.deltaMode === 1 ? 32 : 1;
      off.tx -= e.deltaX * k * 1.1;
      off.ty -= e.deltaY * k * 1.1;
    };
    const onKey = (e: KeyboardEvent) => {
      if (focusRef.current !== null || intro) return;
      const step = 160;
      if (e.key === "ArrowLeft") off.tx += step;
      if (e.key === "ArrowRight") off.tx -= step;
      if (e.key === "ArrowUp") off.ty += step;
      if (e.key === "ArrowDown") off.ty -= step;
    };
    const onResize = () => {
      L = computeLayout(window.innerWidth, window.innerHeight);
      if (intro) rank = computeRank();
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);

    // ---- loop ----
    let raf = 0;
    let fade = 1;
    let prevT = performance.now() / 1000;
    let frame = 0;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now() / 1000;
      const dt = Math.min(0.05, now - prevT);
      prevT = now;
      frame++;

      if (!down && !reduce && focusRef.current === null && !intro) {
        off.tx += Math.cos(now * 0.05) * 9 * dt;
        off.ty += Math.sin(now * 0.037) * 6 * dt;
      }

      const px = off.x;
      const py = off.y;
      off.x = lerp(off.x, off.tx, reduce ? 1 : 0.075);
      off.y = lerp(off.y, off.ty, reduce ? 1 : 0.075);
      speed = lerp(speed, Math.hypot(off.x - px, off.y - py), 0.15);

      if (coords.current && frame % 4 === 0) {
        const fmt = (v: number) => (v < 0 ? "−" : "+") + String(Math.abs(Math.round(v))).padStart(4, "0");
        coords.current.textContent = `${fmt(-off.x)}  ${fmt(off.y)}`;
      }

      fade = lerp(fade, focusRef.current === null ? 1 : 0, 0.12);
      const sq = Math.min(speed * 0.004, 0.14);

      if (intro) {
        if (startTime === null) startTime = now;
        const tRel = now - startTime;
        circleRef.current?.update(tRel);

        const cx0 = L.vw / 2;
        const cy0 = L.vh / 2;

        if (tRel < UNSEAL) {
          // Stages 1 & 2: Magic Circle draws & charges while cards wait sealed at center
          for (let i = 0; i < N; i++) {
            const node = items.current[i];
            if (!node) continue;
            node.style.opacity = "0";
          }
          return;
        }

        if (tRel < INTRO_END) {
          // Stage 3: Unseal — all 24 cards spiral out of the magic circle core
          if (!released && tRel >= UNSEAL + 0.28) {
            released = true;
            setIntroDone(true);
          }

          for (let i = 0; i < N; i++) {
            const node = items.current[i];
            if (!node) continue;
            const tgt = canvasRect(i);
            const tcx = tgt.x + tgt.w / 2;
            const tcy = tgt.y + tgt.h / 2;
            const k = clamp((tRel - UNSEAL - rank[i] * SCATTER_STAGGER) / SCATTER_DUR);
            const e = 1 - Math.pow(1 - k, 4);
            const swirl = (1 - e) * 0.62;
            const cosS = Math.cos(swirl);
            const sinS = Math.sin(swirl);
            const dx = tcx - cx0;
            const dy = tcy - cy0;
            const rx = (dx * cosS - dy * sinS) * e;
            const ry = (dx * sinS + dy * cosS) * e;
            const w = lerp(tgt.w * 0.16, tgt.w, e);
            const h = lerp(tgt.h * 0.16, tgt.h, e);
            const r: Rect = { x: cx0 + rx - w / 2, y: cy0 + ry - h / 2, w, h };
            const rot = (1 - e) * (20 + (rand(i, 6) - 0.5) * 16);
            const op = clamp(k * 3.2);

            cur.current[i] = r;
            node.style.width = `${r.w}px`;
            node.style.height = `${r.h}px`;
            node.style.opacity = String(op);
            node.style.transform = `translate3d(${r.x}px, ${r.y}px, 0) rotate(${rot}deg)`;
          }
          return;
        }

        // Intro finished: hide magic circle overlay & continue seamlessly into steady state
        if (!released) {
          released = true;
          setIntroDone(true);
        }
        circleRef.current?.hide();
        intro = false;
      }

      // Steady state: drifting infinite canvas
      for (let i = 0; i < N; i++) {
        const node = items.current[i];
        if (!node) continue;
        const r = canvasRect(i);
        cur.current[i] = r;
        const isHidden = focusRef.current !== null && i === hiddenRef.current;
        const opacity = isHidden ? 0 : i === hiddenRef.current ? 1 : fade;
        node.style.transform = `translate3d(${r.x}px, ${r.y}px, 0) scale(${1 - sq})`;
        node.style.width = `${r.w}px`;
        node.style.height = `${r.h}px`;
        node.style.opacity = String(opacity);
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("stage");
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      api.current = null;
    };
  }, [setFocus, setIntroDone]);

  return (
    <>
      <div ref={stage} className="fixed inset-0 touch-none select-none overflow-hidden" aria-label="Gallery">
        {SHOTS.map((s, i) => (
          <div
            key={s.src}
            ref={(n) => {
              items.current[i] = n;
            }}
            data-index={i}
            data-cursor=""
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
            onPointerLeave={() => setHover((h) => (h === i ? null : h))}
            className="absolute left-0 top-0 origin-center opacity-0 will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} alt={s.title} draggable={false} className="h-full w-full object-cover" loading={i < 12 ? "eager" : "lazy"} />
            {hover === i && focus === null && introDone && (
              <div className="t pointer-events-none absolute left-0 top-full z-30 mt-2 flex w-max gap-2 whitespace-pre">
                <span className="text-mute">{String(i + 1).padStart(2, "0")}</span>
                <Scramble text={s.title} className="font-sans normal-case tracking-normal" />
              </div>
            )}
          </div>
        ))}

        <div className="pointer-events-none transition-opacity duration-700" style={{ opacity: introDone ? 1 : 0 }}>
          <EdgeBlur />
        </div>
      </div>

      <MagicCircle ref={circleRef} />

      <div
        className="t pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center text-mute sm:flex transition-opacity duration-700"
        style={{ opacity: focus === null && introDone ? 1 : 0 }}
      >
        <span ref={coords} className="whitespace-pre tabular-nums" />
      </div>

      {focus !== null && (
        <FocusView
          index={focus}
          origin={origin}
          getRect={(i) => api.current?.getRect(i) ?? null}
          onIndex={(i) => {
            setHidden(i);
            setFocus(i);
          }}
          onClosed={() => {
            setHidden(null);
            setFocus(null);
          }}
        />
      )}
    </>
  );
}
