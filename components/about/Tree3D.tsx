"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MODELS } from "@/lib/models";

/* --------------------------------------------------------------------------
   Hanami — the sakura tree on a slow turntable, with fallen and drifting
   petals. Drag to orbit 360°, scroll / pinch to zoom.
   -------------------------------------------------------------------------- */

const MODEL_BYTES = 4_912_408;
const BG = 0x0a0a09;
const FALLEN_PETALS = 300;
const AIR_PETALS = 160;
const PETAL_COLORS = ["#ff8fa6", "#fbb8c7", "#f993b0", "#fdabb3", "#ffc9d1", "#f6779b"];

function blobShadow() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(0,0,0,0.6)");
  grd.addColorStop(0.5, "rgba(0,0,0,0.28)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Notched sakura petal lying flat in the XZ plane (~7.5cm × 5.2cm). */
function createPetalGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.036, 0);
  s.bezierCurveTo(-0.014, -0.022, 0.015, -0.027, 0.038, -0.014);
  s.lineTo(0.025, 0);
  s.lineTo(0.038, 0.014);
  s.bezierCurveTo(0.015, 0.027, -0.014, 0.022, -0.036, 0);
  const geo = new THREE.ShapeGeometry(s, 4);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function disposeObject(root: THREE.Object3D) {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (m.geometry) geos.add(m.geometry);
    if (Array.isArray(m.material)) m.material.forEach((mat) => mats.add(mat));
    else if (m.material) mats.add(m.material);
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
}

export function Tree3D() {
  const mount = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const rootEl = document.documentElement;
    rootEl.classList.add("stage");
    const el = mount.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      rootEl.classList.remove("stage");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(BG, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.35;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 140);
    const target = new THREE.Vector3(0, 2.85, 0);
    camera.position.set(0, 3.1, 14.5);

    // studio lighting modelled on Blender studio.py
    scene.add(new THREE.HemisphereLight(0xffeef4, 0x2b1d1c, 1.35));
    const key = new THREE.DirectionalLight(0xffd6c2, 2.2);
    key.position.set(-5, 8.7, 4);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xd6e0ff, 1.15);
    fill.position.set(5, 5.7, 6);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffdcc8, 1.7);
    rim.position.set(1.5, 7.5, -4);
    scene.add(rim);
    const bounce = new THREE.PointLight(0xffb7cc, 1.1, 9);
    bounce.position.set(0, 3.3, 0.3);
    scene.add(bounce);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.53;
    controls.rotateSpeed = 0.6;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 0.45;

    // soft ground contact shadow
    const shadowTex = blobShadow();
    const shadowGeo = new THREE.PlaneGeometry(13, 11);
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.008;
    scene.add(shadow);

    // ---- notched sakura petals: fallen ring + airborne drift ----
    const petalGeo = createPetalGeometry();
    const petalMat = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    const fallen = new THREE.InstancedMesh(petalGeo, petalMat, FALLEN_PETALS);
    for (let i = 0; i < FALLEN_PETALS; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.55 + Math.pow(Math.random(), 0.72) * 3.55;
      const sc = 0.65 + Math.random() * 0.6;
      dummy.position.set(Math.cos(a) * r, 0.012 + Math.random() * 0.006, Math.sin(a) * r * 0.82);
      dummy.rotation.set((Math.random() - 0.5) * 0.2, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.2);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      fallen.setMatrixAt(i, dummy.matrix);
      tmpColor.set(PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0]);
      fallen.setColorAt(i, tmpColor);
    }
    fallen.instanceMatrix.needsUpdate = true;
    if (fallen.instanceColor) fallen.instanceColor.needsUpdate = true;
    scene.add(fallen);

    const air = new THREE.InstancedMesh(petalGeo, petalMat, AIR_PETALS);
    const airState = Array.from({ length: AIR_PETALS }, () => ({
      x: (Math.random() - 0.5) * 8.4,
      y: 0.02 + Math.random() * 5.58,
      z: (Math.random() - 0.5) * 6.4,
      vy: 0.22 + Math.random() * 0.36,
      vx: 0.04 + Math.random() * 0.07,
      ph: Math.random() * Math.PI * 2,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      sc: 0.75 + Math.random() * 0.65,
    }));
    for (let i = 0; i < AIR_PETALS; i++) {
      const p = airState[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, 0);
      dummy.scale.setScalar(p.sc);
      dummy.updateMatrix();
      air.setMatrixAt(i, dummy.matrix);
      tmpColor.set(PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0]);
      air.setColorAt(i, tmpColor);
    }
    air.instanceMatrix.needsUpdate = true;
    if (air.instanceColor) air.instanceColor.needsUpdate = true;
    scene.add(air);

    // ---- responsive portrait-safe framing ----
    const dir = new THREE.Vector3();
    const resize = () => {
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      const aspect = w / h;
      const baseD = Math.max(14.5, 19.5 / Math.max(0.35, aspect));
      dir.subVectors(camera.position, controls.target);
      if (dir.lengthSq() < 1e-6) dir.set(0, 0.25, 1);
      dir.normalize().multiplyScalar(baseD);
      camera.position.copy(controls.target).add(dir);
      camera.aspect = aspect;
      camera.fov = 32;
      camera.far = Math.max(100, baseD * 3.5);
      camera.updateProjectionMatrix();
      controls.minDistance = baseD * 0.58;
      controls.maxDistance = baseD * 1.45;
      scene.fog = new THREE.Fog(BG, baseD * 1.25, baseD * 2.6);
      controls.update();
    };
    resize();
    window.addEventListener("resize", resize);

    // ---- model ----
    let cancelled = false;
    let tree: THREE.Object3D | null = null;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      MODELS.hanami,
      (gltf) => {
        if (cancelled) {
          disposeObject(gltf.scene);
          return;
        }
        tree = gltf.scene;
        const box = new THREE.Box3().setFromObject(tree);
        if (box.min.y !== 0) tree.position.y -= box.min.y;
        scene.add(tree);
        setProgress(100);
        setLoaded(true);
      },
      (e) => {
        if (cancelled) return;
        const total = e.total || MODEL_BYTES;
        setProgress(Math.min(99, Math.round((e.loaded / total) * 100)));
      }
    );

    const clock = new THREE.Clock();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      controls.update();

      if (!reduce) {
        for (let i = 0; i < AIR_PETALS; i++) {
          const p = airState[i];
          p.y -= p.vy * dt;
          p.x += p.vx * dt;
          if (p.y <= 0.02 || p.x > 5.2) {
            p.y = 3.2 + Math.random() * 2.3;
            p.x = (Math.random() - 0.5) * 8.4;
            p.z = (Math.random() - 0.5) * 6.4;
          }
          const sway = Math.sin(t * 0.95 + p.ph);
          dummy.position.set(p.x + sway * 0.3, p.y, p.z + Math.cos(t * 0.72 + p.ph) * 0.24);
          dummy.rotation.set(p.rx + t * 1.15 * p.vy, p.ry + t * 0.85, sway * 0.8);
          dummy.scale.setScalar(p.sc);
          dummy.updateMatrix();
          air.setMatrixAt(i, dummy.matrix);
        }
        air.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      rootEl.classList.remove("stage");
      window.removeEventListener("resize", resize);
      controls.dispose();
      if (tree) disposeObject(tree);
      petalGeo.dispose();
      petalMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <>
      <div
        ref={mount}
        className={`fixed inset-0 touch-none transition-opacity duration-1000 ease-out ${loaded ? "opacity-100" : "opacity-0"}`}
        data-cursor=""
        aria-label="Sakura tree"
      />
      <div
        className="t pointer-events-none fixed inset-0 z-10 flex items-center justify-center text-mute transition-opacity duration-700"
        style={{ opacity: loaded ? 0 : 1 }}
      >
        <span className="tabular-nums">{String(progress).padStart(3, "0")}</span>
      </div>
    </>
  );
}
