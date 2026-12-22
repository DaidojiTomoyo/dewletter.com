"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ExhibitionPlate } from "@/lib/works";

interface ProjectsRingCarousel3DProps {
  plates: ExhibitionPlate[];
  hintText: string;
  onSelectPlate: (plate: ExhibitionPlate) => void;
}

/**
 * Exact shutabug /info Selected Projects 3D Elliptical Ring Carousel:
 * - PerspectiveCamera(fov: 34, z: 9)
 * - Elliptical orbit (sin(o) * b, bobY, cos(o) * b * 0.85)
 * - Y-rotation 0.75 * sin(o) + depth dimming (0.48 at rear -> 1.0 at front)
 * - Drag to turn + ±impulse circular buttons + gentle idle drift (0.12 rad/s)
 */
export function ProjectsRingCarousel3D({
  plates,
  hintText,
  onSelectPlate,
}: ProjectsRingCarousel3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [hoveringItem, setHoveringItem] = useState(false);
  const [frontIndex, setFrontIndex] = useState(0);

  const ringStateRef = useRef({
    angle: 0,
    velocity: 0,
  });

  const platesRef = useRef(plates);
  const onSelectRef = useRef(onSelectPlate);

  useEffect(() => {
    platesRef.current = plates;
    onSelectRef.current = onSelectPlate;
  }, [onSelectPlate, plates]);

  const impulseTurn = useCallback(
    (dir: -1 | 1) => {
      const step = (Math.PI * 2) / Math.max(1, plates.length);
      ringStateRef.current.velocity += dir * step * 0.12;
    },
    [plates.length]
  );

  useEffect(() => {
    const container = stageRef.current;
    if (!container || plates.length === 0) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      40
    );
    camera.position.set(0, 0, 9);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const loader = new THREE.TextureLoader();

    const disposables: Array<{ dispose: () => void }> = [];
    const cardGroups: THREE.Group[] = [];
    const frontMeshes: THREE.Mesh[] = [];
    const frontMats: THREE.MeshBasicMaterial[] = [];

    const cardH = 1.82;
    const cardW = cardH * 1.48;
    const bodyGeo = new THREE.BoxGeometry(cardW, cardH, 0.055);
    const faceGeo = new THREE.PlaneGeometry(cardW, cardH);
    const bodyMat = new THREE.MeshBasicMaterial({ color: 0x151514 });
    disposables.push(bodyGeo, faceGeo, bodyMat);

    plates.forEach((plate, idx) => {
      const grp = new THREE.Group();
      scene.add(grp);
      cardGroups.push(grp);

      const tex = loader.load(plate.previewImage);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      disposables.push(tex);

      const box = new THREE.Mesh(bodyGeo, bodyMat);
      grp.add(box);

      const fMat = new THREE.MeshBasicMaterial({
        map: tex,
      });
      disposables.push(fMat);
      frontMats.push(fMat);

      const front = new THREE.Mesh(faceGeo, fMat);
      front.position.z = 0.03;
      front.userData = { plateIndex: idx };
      frontMeshes.push(front);
      grp.add(front);

      const back = new THREE.Mesh(faceGeo, fMat);
      back.rotation.y = Math.PI;
      back.position.z = -0.03;
      grp.add(back);
    });

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let pointerInside = false;
    let isDown = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let hoveredIdx = -1;

    function syncPointer(clientX: number, clientY: number) {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      pointerInside = true;
    }

    function onPointerDown(e: PointerEvent) {
      if (e.button !== 0) return;
      isDown = true;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      setDragging(true);
    }

    function onPointerMove(e: PointerEvent) {
      syncPointer(e.clientX, e.clientY);
      if (!isDown) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      ringStateRef.current.velocity = dx * 0.0045;
      ringStateRef.current.angle += dx * 0.005;
    }

    function onPointerUp(e: PointerEvent) {
      if (!isDown) return;
      isDown = false;
      setDragging(false);

      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 7) {
        syncPointer(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(frontMeshes, false);
        if (hits.length > 0) {
          const pIdx = (
            hits[0].object.userData as { plateIndex?: number }
          ).plateIndex;
          if (pIdx !== undefined && platesRef.current[pIdx]) {
            onSelectRef.current(platesRef.current[pIdx]);
          }
        }
      }
    }

    function onPointerLeave() {
      pointerInside = false;
      isDown = false;
      hoveredIdx = -1;
      setDragging(false);
      setHoveringItem(false);
    }

    function onResize() {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const a = w / h;
      camera.aspect = a;
      // Pull camera back proportionally on narrow portrait screens so the front card & ring fit cleanly
      camera.position.z = a < 0.85 ? Math.min(13.2, 8.6 / Math.max(0.55, a)) : 9;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    onResize();

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let reportedFront = 0;
    const count = plates.length;

    function tick(now: number) {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const st = ringStateRef.current;
      if (!isDown) {
        // Gentle idle drift (0.12 rad/s) + friction decay (0.94**(60*dt))
        st.angle += st.velocity + 0.11 * dt;
        st.velocity *= Math.pow(0.93, 60 * dt);
      }

      if (pointerInside && !isDown) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(frontMeshes, false);
        if (hits.length > 0) {
          hoveredIdx =
            (hits[0].object.userData as { plateIndex?: number }).plateIndex ??
            -1;
          setHoveringItem(true);
        } else {
          hoveredIdx = -1;
          setHoveringItem(false);
        }
      }

      const isNarrow = (container?.clientWidth ?? 1200) < 760;
      const radiusX = isNarrow ? 2.1 : 3.25;
      const radiusZ = radiusX * 0.82;

      let bestZ = -Infinity;
      let nearestFront = reportedFront;

      for (let i = 0; i < count; i += 1) {
        const o = st.angle + (i / count) * Math.PI * 2;
        const x = Math.sin(o) * radiusX;
        const z = Math.cos(o) * radiusZ;
        const bob = Math.sin(now * 0.0014 + i * 1.1) * 0.045;

        const grp = cardGroups[i];
        grp.position.set(x, bob, z);
        grp.rotation.y = 0.72 * Math.sin(o);

        const targetScale = hoveredIdx === i ? 1.055 : 1.0;
        const nextScale = grp.scale.x + (targetScale - grp.scale.x) * 0.12;
        grp.scale.setScalar(nextScale);

        // Exact shutabug depth dimming: 0.5 at rear -> 1.0 at front
        const brightness = 0.42 + 0.58 * ((Math.cos(o) + 1) * 0.5);
        frontMats[i].color.setScalar(brightness);

        if (z > bestZ) {
          bestZ = z;
          nearestFront = i;
        }
      }

      if (nearestFront !== reportedFront) {
        reportedFront = nearestFront;
        setFrontIndex(nearestFront);
      }

      renderer.render(scene, camera);
    }

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [plates]);

  const frontPlate = plates[frontIndex] ?? plates[0];

  return (
    <div className="w-full select-none">
      <div
        ref={stageRef}
        className={`h-[clamp(17.5rem,52vh,44rem)] w-full touch-pan-y ${
          hoveringItem
            ? "cursor-pointer"
            : dragging
              ? "cursor-grabbing"
              : "cursor-grab"
        }`}
      />

      {/* Caption & Circular 1px Controls underneath the 3D Ring */}
      <div className="mx-auto flex max-w-[620px] flex-col items-center gap-4 px-4 text-center">
        {frontPlate ? (
          <div>
            <div className="voice-serif text-lg text-ink">
              {frontPlate.title}
            </div>
            <div className="voice-chrome mt-1 text-dim">{frontPlate.meta}</div>
          </div>
        ) : null}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => impulseTurn(1)}
            aria-label="Turn left"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink"
          >
            <ArrowLeft className="h-4 w-4 stroke-[1.4]" />
          </button>

          <span className="voice-chrome px-2 text-[10px] text-dim">
            {hintText}
          </span>

          <button
            type="button"
            onClick={() => impulseTurn(-1)}
            aria-label="Turn right"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink"
          >
            <ArrowRight className="h-4 w-4 stroke-[1.4]" />
          </button>
        </div>
      </div>
    </div>
  );
}
