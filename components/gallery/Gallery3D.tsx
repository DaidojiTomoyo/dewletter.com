"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useView } from "@/components/ViewContext";
import { FocusView, type Rect } from "@/components/gallery/FocusView";
import { Scramble } from "@/components/ui/Scramble";
import { EdgeBlur } from "@/components/gallery/EdgeBlur";
import { SHOTS } from "@/lib/site";

/* --------------------------------------------------------------------------
   3D mode: an endless dark tunnel. Images hang along a spiral and dissolve
   into fog in the distance. Scroll / drag to travel; the pointer steers
   the gaze; dust drifts in the air.
   -------------------------------------------------------------------------- */

const N = SHOTS.length;
const SPACING = 2.4;
const LOOP = N * SPACING;
const BG = 0x0a0a09;

function rand(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export function Gallery3D() {
  const { focus, setFocus } = useView();
  const mount = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const depth = useRef<HTMLSpanElement>(null);
  const focusRef = useRef<number | null>(null);
  const hiddenRef = useRef<number | null>(null);
  const api = useRef<{ getRect: (i: number) => Rect | null } | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [origin, setOrigin] = useState<Rect | null>(null);
  const [hidden, setHidden] = useState<number | null>(null);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);
  useEffect(() => {
    hiddenRef.current = hidden;
  }, [hidden]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("stage");
    const el = mount.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(BG, 1);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(BG, 4, 34);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 80);

    // ---- images ----
    const loader = new THREE.TextureLoader();
    const meshes: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
    const base: { x: number; y: number; z: number; s: number }[] = [];
    const geos: THREE.PlaneGeometry[] = [];
    SHOTS.forEach((shot, i) => {
      const h = 1.25 * (0.8 + rand(i, 1) * 0.5);
      const geo = new THREE.PlaneGeometry(h * shot.ratio, h);
      geos.push(geo);
      const mat = new THREE.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: 0, fog: true });
      loader.load(shot.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        mat.map = tex;
        mat.needsUpdate = true;
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.index = i;
      scene.add(mesh);
      meshes.push(mesh);
      const a = i * 2.39996; // golden angle spiral
      const r = 2.3 + rand(i, 2) * 1.3;
      base.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: -i * SPACING, s: 1 });
    });

    // ---- dust ----
    const dustCount = 900;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 16;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      dustPos[i * 3 + 2] = -Math.random() * LOOP;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0xcfc9bd, size: 0.025, transparent: true, opacity: 0.55, fog: true, depthWrite: false });
    const dustA = new THREE.Points(dustGeo, dustMat);
    const dustB = new THREE.Points(dustGeo, dustMat);
    scene.add(dustA, dustB);

    // ---- layout scale per viewport ----
    let vw = 1;
    let vh = 1;
    let spreadX = 1;
    let spreadY = 1;
    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      renderer.setSize(vw, vh);
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      const aspect = vw / vh;
      spreadX = aspect > 1 ? Math.min(1.7, aspect) : 0.62;
      spreadY = aspect > 1 ? 0.85 : 1.1;
      const s = aspect > 1 ? 1 : 0.62;
      meshes.forEach((m) => m.scale.setScalar(s));
      base.forEach((b) => (b.s = s));
    };
    resize();
    window.addEventListener("resize", resize);

    // ---- state ----
    const travel = { t: 0, v: -14 }; // fly-in from behind
    let vel = 0;
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    const pointer = new THREE.Vector2(-10, -10);
    const ray = new THREE.Raycaster();
    let hovered: number | null = null;
    let down = false;
    let moved = 0;
    let last = { y: 0, t: 0 };
    let dragV = 0;

    const projectRect = (i: number): Rect | null => {
      const m = meshes[i];
      if (m.position.z > -0.6) return null;
      const g = m.geometry.parameters;
      const hw = g.width / 2;
      const hh = g.height / 2;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [cx, cy] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) {
        const p = new THREE.Vector3(cx, cy, 0).applyMatrix4(m.matrixWorld).project(camera);
        const sx = (p.x * 0.5 + 0.5) * vw;
        const sy = (-p.y * 0.5 + 0.5) * vh;
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
      if (x1 < 0 || x0 > vw || y1 < 0 || y0 > vh) return null;
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    };
    api.current = { getRect: projectRect };

    const onMove = (e: PointerEvent) => {
      pointer.set((e.clientX / vw) * 2 - 1, -(e.clientY / vh) * 2 + 1);
      look.tx = pointer.x;
      look.ty = pointer.y;
      if (!down) return;
      const dy = e.clientY - last.y;
      const now = performance.now();
      moved += Math.abs(dy) + Math.abs(e.movementX || 0);
      travel.t += dy * 0.02;
      dragV = (dy * 0.02) / Math.max(1, now - last.t) * 16;
      last = { y: e.clientY, t: now };
    };
    const onDown = (e: PointerEvent) => {
      if (focusRef.current !== null) return;
      down = true;
      moved = 0;
      dragV = 0;
      last = { y: e.clientY, t: performance.now() };
      pointer.set((e.clientX / vw) * 2 - 1, -(e.clientY / vh) * 2 + 1);
      el.setPointerCapture(e.pointerId);
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      el.releasePointerCapture?.(e.pointerId);
      if (moved < 6) {
        // tap: pick at the release point
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObjects(meshes, false).find((h) => (h.object as THREE.Mesh).position.z < -0.6);
        if (hit) {
          const i = hit.object.userData.index as number;
          const r = projectRect(i);
          setOrigin(r);
          setHidden(i);
          setFocus(i);
        }
        return;
      }
      if (performance.now() - last.t < 80) travel.t += dragV * 12;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (focusRef.current !== null) return;
      const k = e.deltaMode === 1 ? 32 : 1;
      travel.t -= (e.deltaY + e.deltaX) * k * 0.006;
    };
    const onKey = (e: KeyboardEvent) => {
      if (focusRef.current !== null) return;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") travel.t += SPACING;
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") travel.t -= SPACING;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);

    // ---- loop ----
    const clock = new THREE.Clock();
    let raf = 0;
    let frame = 0;
    let fade = 1;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;
      frame++;

      const open = focusRef.current === null;
      if (open && !down && !reduce) travel.t += dt * 0.22; // slow drift forward
      const prev = travel.v;
      travel.v = lerp(travel.v, travel.t, frame < 120 ? 0.035 : 0.07);
      vel = lerp(vel, travel.v - prev, 0.2);

      look.x = lerp(look.x, look.tx, 0.05);
      look.y = lerp(look.y, look.ty, 0.05);
      camera.rotation.set(look.y * 0.1, -look.x * 0.16, -vel * 0.6 + look.x * -0.02);
      const fov = 60 + Math.min(Math.abs(vel) * 90, 22);
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = lerp(camera.fov, fov, 0.15);
        camera.updateProjectionMatrix();
      }

      fade = lerp(fade, open ? 1 : 0, 0.1);

      for (let i = 0; i < N; i++) {
        const m = meshes[i];
        const b = base[i];
        const dz = mod(b.z + travel.v, LOOP) - LOOP + 2; // [-(LOOP-2), 2)
        const sway = Math.sin(time * 0.4 + i) * 0.06;
        m.position.set(b.x * spreadX, b.y * spreadY + sway, dz);
        m.rotation.y = -Math.atan2(m.position.x, 9) * 0.7;
        m.rotation.x = Math.atan2(m.position.y, 12) * 0.4;
        const isHover = hovered === i;
        const target = isHover ? 1.08 : 1;
        const s = lerp(m.scale.x / b.s, target, 0.12) * b.s;
        m.scale.setScalar(s);
        // passing the camera: fade out; far end is swallowed by fog
        const nearFade = smooth(1.2, -0.8, dz);
        const isHidden = !open && hiddenRef.current === i;
        m.material.opacity = isHidden ? 0 : nearFade * (hiddenRef.current === i ? 1 : fade);
        const c = isHover ? 1 : 0.92;
        m.material.color.setScalar(m.material.map ? lerp(m.material.color.r, c, 0.12) : 0.13);
      }

      const dz = mod(travel.v, LOOP);
      dustA.position.z = dz;
      dustB.position.z = dz - LOOP;
      dustA.rotation.z = dustB.rotation.z = time * 0.01;

      // hover picking
      if (open && !down) {
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObjects(meshes, false).find((h) => (h.object as THREE.Mesh).position.z < -0.6);
        const idx = hit ? (hit.object.userData.index as number) : null;
        if (idx !== hovered) {
          hovered = idx;
          setHover(idx);
          if (idx === null) el.removeAttribute("data-cursor");
          else el.setAttribute("data-cursor", "");
        }
      }
      if (label.current) {
        const r = hovered !== null && open ? projectRect(hovered) : null;
        if (r) {
          label.current.style.opacity = "1";
          label.current.style.transform = `translate3d(${r.x}px, ${r.y + r.h + 8}px, 0)`;
        } else label.current.style.opacity = "0";
      }
      if (depth.current && frame % 4 === 0) {
        depth.current.textContent = `Z ${travel.v < 0 ? "−" : "+"}${String(Math.abs(Math.round(travel.v * 10))).padStart(4, "0")}`;
      }

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("stage");
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      meshes.forEach((m) => {
        m.material.map?.dispose();
        m.material.dispose();
      });
      geos.forEach((g) => g.dispose());
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
  }, [setFocus]);

  return (
    <>
      <div ref={mount} className="fixed inset-0 touch-none select-none" aria-label="3D gallery" />
      <EdgeBlur />

      <div
        ref={label}
        className="t pointer-events-none fixed left-0 top-0 z-30 flex gap-2 whitespace-pre opacity-0 transition-opacity duration-300"
      >
        {hover !== null && (
          <>
            <span className="text-mute">{String(hover + 1).padStart(2, "0")}</span>
            <Scramble key={hover} text={SHOTS[hover].title} className="font-sans normal-case tracking-normal" />
          </>
        )}
      </div>

      <div
        className="t pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center text-mute sm:flex transition-opacity duration-500"
        style={{ opacity: focus === null ? 1 : 0 }}
      >
        <span ref={depth} className="whitespace-pre tabular-nums" />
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
