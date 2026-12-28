"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MODELS } from "@/lib/models";

/* --------------------------------------------------------------------------
   The sealing wand as the cursor.
   The beak tip is the pointer; the staff hangs from it on a spring,
   sways with movement and trails sparkles. Pressing swings it.
   Desktop only — small windows get <ClickSparkles/> instead.
   -------------------------------------------------------------------------- */

// beak tip in model space (Y-up, head on top, beak toward −X)
const TIP = new THREE.Vector3(-0.07, 0.541, 0);
const BASE_ANGLE = 0.62; // staff leans down-right

export interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  rot: number;
}
export const COLORS = ["#fff6dc", "#ffc3d8", "#ffd77e", "#ffffff"];

export function drawSpark(ctx: CanvasRenderingContext2D, s: Spark) {
  const k = 1 - s.life / s.max;
  const r = s.size * (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8);
  if (r <= 0) return;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.rot);
  ctx.globalAlpha = Math.min(1, 1.4 - k);
  ctx.fillStyle = s.color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.fill();
  ctx.restore();
}

export function WandCursor() {
  const glRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = true; // only mounted on desktop (see MagicCursor)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = glRef.current!;
    const fx = fxRef.current;
    const ctx = fx?.getContext("2d") ?? null;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: gl, alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-1, 2, 3);
    scene.add(key);

    // pixel-space orthographic camera: (0,0) top-left, y down = −y
    const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000);
    let W = 1;
    let H = 1;
    let scale = 1;
    const resize = () => {
      if (fine) {
        W = window.innerWidth;
        H = window.innerHeight;
      } else {
        W = 96;
        H = 150;
      }
      renderer.setSize(W, H, false);
      gl.style.width = `${W}px`;
      gl.style.height = `${H}px`;
      Object.assign(gl.style, fine
        ? { left: "0px", top: "0px", pointerEvents: "none" }
        : { right: "12px", bottom: "56px", pointerEvents: "auto" });
      if (fx) fx.style.display = fine ? "block" : "none";
      camera.right = W;
      camera.bottom = -H;
      camera.updateProjectionMatrix();
      scale = fine ? Math.min(300, Math.max(220, H * 0.3)) : 170;
      if (fx && ctx) {
        const d = Math.min(window.devicePixelRatio, 2);
        fx.width = W * d;
        fx.height = H * d;
        fx.style.width = `${W}px`;
        fx.style.height = `${H}px`;
        ctx.setTransform(d, 0, 0, d, 0, 0);
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const holder = new THREE.Group(); // positioned at the pointer, rotates around the tip
    const spin = new THREE.Group(); // yaw for depth
    holder.add(spin);
    scene.add(holder);

    let ready = false;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(MODELS.wand, (gltf) => {
      const model = gltf.scene;
      model.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
        if (m && "transmission" in m) {
          m.transmission = 0; // keeps gems solid on a transparent canvas
          m.envMapIntensity = 1.2;
        }
      });
      model.position.copy(TIP).multiplyScalar(-1);
      spin.add(model);
      ready = true;
      document.documentElement.setAttribute("data-wand", "on");
    });

    // ---- motion state ----
    const pos = { x: W * 0.7, y: H * 0.5, tx: W * 0.7, ty: H * 0.5 };
    if (!fine) {
      pos.x = pos.tx = 30;
      pos.y = pos.ty = 24;
    }
    const ang = { a: 0, v: 0 }; // sway angle (spring)
    let hovering = false;
    let visible = !fine;
    let grow = 1;
    const sparks: Spark[] = [];

    const emit = (x: number, y: number, n: number, burst = false) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = burst ? 1.5 + Math.random() * 3.5 : Math.random() * 0.6;
        sparks.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp + (burst ? -0.5 : 0.25),
          life: 0,
          max: 40 + Math.random() * 40,
          size: (burst ? 4 : 2.5) + Math.random() * (burst ? 6 : 4),
          color: COLORS[(Math.random() * COLORS.length) | 0],
          rot: Math.random() * Math.PI,
        });
      }
      if (sparks.length > 400) sparks.splice(0, sparks.length - 400);
    };

    const onMove = (e: PointerEvent) => {
      if (!fine) return;
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (!visible) {
        visible = true;
        pos.x = pos.tx;
        pos.y = pos.ty;
      }
      hovering = !!(e.target as HTMLElement | null)?.closest?.("[data-cursor], a, button");
    };
    const onDown = (e: PointerEvent) => {
      if (!fine) return;
      ang.v -= 16;
      emit(e.clientX, e.clientY, 22, true);
    };
    const onLeave = () => {
      if (fine) visible = false;
    };
    const onTap = () => {
      ang.v -= 14;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    if (!fine) gl.addEventListener("pointerdown", onTap);

    // ---- loop ----
    const clock = new THREE.Clock();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      const px = pos.x;
      const py = pos.y;
      const k = fine ? 0.38 : 1;
      pos.x += (pos.tx - pos.x) * k;
      pos.y += (pos.ty - pos.y) * k;
      const vx = (pos.x - px) / Math.max(dt, 1e-3);
      const moved = Math.hypot(pos.x - px, pos.y - py);

      // spring: staff swings against horizontal motion
      const target = reduce ? 0 : Math.max(-0.55, Math.min(0.55, -vx * 0.0008));
      ang.v += ((target - ang.a) * 90 - ang.v * 9) * dt;
      ang.a += ang.v * dt;

      grow += ((hovering ? 1.12 : 1) - grow) * 0.15;
      const s = scale * grow * (visible ? 1 : 0.001);

      holder.position.set(pos.x, -pos.y, 0);
      holder.rotation.z = BASE_ANGLE + ang.a + (fine ? 0 : Math.sin(t * 1.2) * 0.06);
      holder.scale.setScalar(s);
      spin.rotation.y = 0.35 + Math.sin(t * 0.6) * 0.25 + Math.max(-0.6, Math.min(0.6, vx * 0.0006));
      if (!fine) holder.position.y = -pos.y + Math.sin(t * 1.6) * 3;

      if (ready) renderer.render(scene, camera);

      // sparkles
      if (ctx && fx) {
        if (fine && visible && moved > 1.5 && !reduce) emit(pos.x, pos.y, Math.min(4, Math.floor(moved / 6) + 1));
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter";
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life += 1;
          if (sp.life >= sp.max) {
            sparks.splice(i, 1);
            continue;
          }
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.96;
          sp.vy = sp.vy * 0.96 + 0.03;
          sp.rot += 0.03;
          drawSpark(ctx, sp);
        }
        ctx.globalCompositeOperation = "source-over";
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      gl.removeEventListener("pointerdown", onTap);
      document.documentElement.removeAttribute("data-wand");
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <>
      {/* desktop: full-screen layers above everything; touch: small corner canvas */}
      <canvas ref={fxRef} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[99] hidden" />
      <canvas ref={glRef} aria-hidden className="fixed z-[100]" />
    </>
  );
}
