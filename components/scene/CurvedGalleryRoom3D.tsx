"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import type { GalleryTheme, SiteDictionary } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import type { ExhibitionCollection, ExhibitionPlate } from "@/lib/works";

interface CurvedGalleryRoom3DProps {
  dict: SiteDictionary;
  collections: ExhibitionCollection[];
  plates: ExhibitionPlate[];
  theme: GalleryTheme;
  bootReady: boolean;
  onOpenLiveSandbox: (plate: ExhibitionPlate) => void;
}

const DARK_ROOM = {
  bg: 0x11151f,
  floor: 0x2a2a2e,
  outerWall: 0xe9e7e1,
  innerWall: 0xe2e0da,
  lampOpacity: 0.54,
  poolOpacity: 0.16,
};

const LIGHT_ROOM = {
  bg: 0xf0efeb,
  floor: 0xd3d1cb,
  outerWall: 0xfbfaf7,
  innerWall: 0xf4f3ef,
  lampOpacity: 0.22,
  poolOpacity: 0.05,
};

const OUTER_R = 12.0;
const INNER_R = 7.4;
const WALL_H = 3.6;
const WALK_R = 9.7;
const TOTAL_SLOTS = 30;
const SLOT_STEP = (Math.PI * 2) / TOTAL_SLOTS; // 0.20944 rad (~12.0°, matching shutabug's 0.20833 rad!)

function normalizeAngle(a: number): number {
  let res = a % (Math.PI * 2);
  if (res > Math.PI) res -= Math.PI * 2;
  if (res < -Math.PI) res += Math.PI * 2;
  return res;
}

function smoothstep(min: number, max: number, value: number): number {
  const x = Math.max(0, Math.min(1, (value - min) / Math.max(1e-5, max - min)));
  return x * x * (3 - 2 * x);
}

/** Shared 256x256 radial gradient texture for additive gallery track lamps & floor pools */
function createRadialLampTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      0,
      size * 0.5,
      size * 0.5,
      size * 0.5
    );
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.35, "rgba(255, 255, 255, 0.55)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Soft contact shadow behind 0px sharp gallery canvases */
function createCanvasShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.filter = "blur(8px)";
    ctx.fillStyle = "rgba(12, 12, 14, 0.30)";
    ctx.fillRect(16, 19, size - 32, size - 32);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 512x256 physical wall label plaque flush with left edge, 10cm below painting */
function createWallPlaqueTexture(
  author: string,
  title: string,
  collectionTag: string
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f7f6f2";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#1a1a1a";
    ctx.font = '600 42px Georgia, "Times New Roman", "Songti SC", serif';
    ctx.fillText(author, 30, 74);

    const shortTitle = title.length > 20 ? `${title.slice(0, 19)}…` : title;
    ctx.font = 'italic 400 38px Georgia, "Times New Roman", "Songti SC", serif';
    ctx.fillText(shortTitle, 30, 138);

    ctx.fillStyle = "rgba(26, 26, 26, 0.6)";
    ctx.font = '400 24px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.fillText(collectionTag.toUpperCase(), 30, 198);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** 512x640 printed architectural section divider placard (#efede7) */
function createSectionPlacardTexture(
  title: string,
  countLabel: string
): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#efede7";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#1a1a1a";
    ctx.font =
      '600 54px "Oswald", "Helvetica Neue", Arial, "PingFang SC", sans-serif';
    const tokens = title.split(/\s+/);
    let y = 136;
    for (const token of tokens) {
      if (token === "·") continue;
      ctx.fillText(token, 44, y);
      y += 64;
    }

    ctx.fillStyle = "rgba(26, 26, 26, 0.6)";
    ctx.font = '400 24px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.fillText(countLabel.toUpperCase(), 44, y + 32);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface OuterSlotDef {
  angle: number;
  kind: "placard" | "plate";
  collectionIndex: number;
  plateIndex?: number;
}

interface FocusTarget {
  plate: ExhibitionPlate;
  camPos: THREE.Vector3;
  lookAt: THREE.Vector3;
}

/**
 * Build a 10-slot exhibition sequence repeated 3x around the 30-slot (360°) rotunda wall:
 * [0] Placard: SCENERY (04 SCENES)
 * [1] West Lake
 * [2] Dongqian Lake
 * [3] Summer Palace
 * [4] Zhanqiao Pier
 * [5] Placard: SNOWY NIGHT TREE
 * [6] Snowy Night Tree
 * [7] Placard: DEWLETTER.COM
 * [8] dewletter.com
 * [9] West Lake (reprised anchor before next cycle)
 */
function buildOuterSlots(): OuterSlotDef[] {
  const pattern: Array<Omit<OuterSlotDef, "angle">> = [
    { kind: "placard", collectionIndex: 0 },
    { kind: "plate", collectionIndex: 0, plateIndex: 0 },
    { kind: "plate", collectionIndex: 0, plateIndex: 1 },
    { kind: "plate", collectionIndex: 0, plateIndex: 2 },
    { kind: "plate", collectionIndex: 0, plateIndex: 3 },
    { kind: "placard", collectionIndex: 1 },
    { kind: "plate", collectionIndex: 1, plateIndex: 4 },
    { kind: "placard", collectionIndex: 2 },
    { kind: "plate", collectionIndex: 2, plateIndex: 5 },
    { kind: "plate", collectionIndex: 0, plateIndex: 0 },
  ];

  return Array.from({ length: TOTAL_SLOTS }, (_, i) => {
    const item = pattern[i % pattern.length];
    return {
      ...item,
      angle: i * SLOT_STEP,
    };
  });
}

const OUTER_SLOTS = buildOuterSlots();

export function CurvedGalleryRoom3D({
  dict,
  collections,
  plates,
  theme,
  bootReady,
  onOpenLiveSandbox,
}: CurvedGalleryRoom3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorTipRef = useRef<HTMLDivElement>(null);

  const [activeCollectionIdx, setActiveCollectionIdx] = useState(0);
  const [activePlateIdx, setActivePlateIdx] = useState(0);
  const [focusedPlate, setFocusedPlate] = useState<ExhibitionPlate | null>(
    null
  );
  const [hoveringArt, setHoveringArt] = useState(false);
  const [dragging, setDragging] = useState(false);

  const navRef = useRef({
    // Position viewer so Scenery Placard + 4 Scenery paintings sweep cleanly from center-left to foreground right!
    angle: -0.18,
    stepTargetAngle: null as number | null,
    velocity: 0,
    userInteracted: false,
    pointerX: 0,
    pointerY: 0,
    focus: null as FocusTarget | null,
  });

  const themeRef = useRef<GalleryTheme>(theme);
  const bootReadyRef = useRef<boolean>(bootReady);
  const platesRef = useRef<ExhibitionPlate[]>(plates);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    bootReadyRef.current = bootReady;
  }, [bootReady]);

  useEffect(() => {
    platesRef.current = plates;
  }, [plates]);

  const exitCloserFocus = useCallback(() => {
    navRef.current.focus = null;
    setFocusedPlate(null);
  }, []);

  // Step camera between collection sections around the ring (← / →)
  const stepCollection = useCallback((dir: -1 | 1) => {
    const nav = navRef.current;
    nav.focus = null;
    setFocusedPlate(null);
    nav.userInteracted = true;

    const baseAngle =
      nav.stepTargetAngle !== null ? nav.stepTargetAngle : nav.angle;
    const currentGaze = baseAngle + 0.42;

    const placardAngles: number[] = [];
    for (let wrap = -2; wrap <= 2; wrap += 1) {
      for (const s of OUTER_SLOTS) {
        if (s.kind === "placard") {
          placardAngles.push(s.angle + 0.22 + wrap * Math.PI * 2);
        }
      }
    }
    placardAngles.sort((a, b) => a - b);

    let nextGaze = currentGaze + dir * (SLOT_STEP * 3);
    if (dir > 0) {
      for (const a of placardAngles) {
        if (a > currentGaze + 0.12) {
          nextGaze = a;
          break;
        }
      }
    } else {
      for (let i = placardAngles.length - 1; i >= 0; i -= 1) {
        if (placardAngles[i] < currentGaze - 0.12) {
          nextGaze = placardAngles[i];
          break;
        }
      }
    }

    nav.velocity = 0;
    nav.stepTargetAngle = nextGaze - 0.42;
  }, []);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    const palette = themeRef.current === "light" ? LIGHT_ROOM : DARK_ROOM;
    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(palette.bg);
    scene.background = bgColor;
    const sceneFog = new THREE.Fog(palette.bg, 8, 24);
    scene.fog = sceneFog;

    // Exact shutabug camera: fov 62, near 0.1, far 60
    const camera = new THREE.PerspectiveCamera(
      62,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      60
    );
    camera.position.set(0, 1.55, WALK_R);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Open-Ended Outer Wall (r=12, h=3.6, y=1.8, BackSide)
    const outerWallGeo = new THREE.CylinderGeometry(
      OUTER_R,
      OUTER_R,
      WALL_H,
      160,
      1,
      true
    );
    const outerWallMat = new THREE.MeshBasicMaterial({
      color: palette.outerWall,
      side: THREE.BackSide,
    });
    const outerWall = new THREE.Mesh(outerWallGeo, outerWallMat);
    outerWall.position.set(0, 1.8, 0);
    scene.add(outerWall);
    disposables.push(outerWallGeo, outerWallMat);

    // 2. Open-Ended Inner Wall (r=7.4, h=3.6, y=1.8, FrontSide, fades smoothly when camera moves inward)
    const innerWallGeo = new THREE.CylinderGeometry(
      INNER_R,
      INNER_R,
      WALL_H,
      120,
      1,
      true
    );
    const innerWallMat = new THREE.MeshBasicMaterial({
      color: palette.innerWall,
      side: THREE.FrontSide,
      transparent: true,
      opacity: 1,
    });
    const innerWall = new THREE.Mesh(innerWallGeo, innerWallMat);
    innerWall.position.set(0, 1.8, 0);
    scene.add(innerWall);
    disposables.push(innerWallGeo, innerWallMat);

    // 3. Corridor Floor Ring (7.2 -> 12.2, y=0)
    const floorGeo = new THREE.RingGeometry(7.2, 12.2, 160);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshBasicMaterial({
      color: palette.floor,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.set(0, 0, 0);
    scene.add(floor);
    disposables.push(floorGeo, floorMat);

    // 4. Shared Additive Lamp & Floor Pool Textures / Geometries
    const lampTex = createRadialLampTexture();
    const shadowTex = createCanvasShadowTexture();
    disposables.push(lampTex, shadowTex);

    const outerLampGeo = new THREE.PlaneGeometry(2.5, 3.0);
    const innerLampGeo = new THREE.PlaneGeometry(2.3, 2.8);
    const poolGeo = new THREE.PlaneGeometry(2.6, 2.0);
    poolGeo.rotateX(-Math.PI / 2);
    const placardGeo = new THREE.PlaneGeometry(1.15, 1.44);
    const plaqueGeo = new THREE.PlaneGeometry(0.5, 0.25);

    const outerLampMat = new THREE.MeshBasicMaterial({
      map: lampTex,
      color: 0xfff1d6,
      transparent: true,
      opacity: palette.lampOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

    const innerLampMat = new THREE.MeshBasicMaterial({
      map: lampTex,
      color: 0xfff1d6,
      transparent: true,
      opacity: palette.lampOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

    const poolMat = new THREE.MeshBasicMaterial({
      map: lampTex,
      color: 0xffe8c2,
      transparent: true,
      opacity: palette.poolOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

    const outerShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });

    const innerFadeMaterials: THREE.MeshBasicMaterial[] = [innerWallMat];

    disposables.push(
      outerLampGeo,
      innerLampGeo,
      poolGeo,
      placardGeo,
      plaqueGeo,
      outerLampMat,
      innerLampMat,
      poolMat,
      outerShadowMat
    );

    // Load all 6 genuine plate textures
    const texLoader = new THREE.TextureLoader();
    const plateTextures = plates.map((p) => {
      const t = texLoader.load(p.previewImage);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      disposables.push(t);
      return t;
    });

    const placardTextures = collections.map((col) => {
      const t = createSectionPlacardTexture(col.title, col.countLabel);
      disposables.push(t);
      return t;
    });

    const plaqueTextures = plates.map((p) => {
      const t = createWallPlaqueTexture(SITE.name, p.title, p.collectionTitle);
      disposables.push(t);
      return t;
    });

    const clickablePaintings: THREE.Mesh[] = [];

    // 5. Populate All 30 Outer Wall Slots (r = 11.97, rotation.y = angle + Math.PI)
    OUTER_SLOTS.forEach((slot) => {
      const anchor = new THREE.Group();
      const r = 11.97;
      anchor.position.set(Math.sin(slot.angle) * r, 0, Math.cos(slot.angle) * r);
      anchor.rotation.y = slot.angle + Math.PI;
      scene.add(anchor);

      // Overhead warm radial wall wash (#fff1d6, 2.5 x 3.0 at y = 1.8)
      const lamp = new THREE.Mesh(outerLampGeo, outerLampMat);
      lamp.position.set(0, 1.8, 0.01);
      anchor.add(lamp);

      // Floor warm light pool (#ffe8c2, 2.6 x 2.0 at [0, 0.02, 1.1])
      const pool = new THREE.Mesh(poolGeo, poolMat);
      pool.position.set(0, 0.02, 1.1);
      anchor.add(pool);

      if (slot.kind === "placard") {
        const colIdx = slot.collectionIndex % placardTextures.length;
        const pMat = new THREE.MeshBasicMaterial({
          map: placardTextures[colIdx],
        });
        disposables.push(pMat);

        const pMesh = new THREE.Mesh(placardGeo, pMat);
        pMesh.position.set(0, 1.55, 0.025);
        anchor.add(pMesh);
      } else if (slot.plateIndex !== undefined) {
        const pIdx = slot.plateIndex % plates.length;
        const plate = plates[pIdx];
        const ratio = Math.max(0.55, Math.min(1.5, plate.aspectRatio));
        const h = 1.45;
        const w = h * ratio; // 2.175m wide inside 2.51m arc slot -> crisp 33cm museum spacing!

        const shadowGeo = new THREE.PlaneGeometry(w * 1.1, h * 1.12);
        const shadowMesh = new THREE.Mesh(shadowGeo, outerShadowMat);
        shadowMesh.position.set(0, 1.58, 0.016);
        anchor.add(shadowMesh);
        disposables.push(shadowGeo);

        // 0px sharp stretcher depth edge
        const boxGeo = new THREE.BoxGeometry(w, h, 0.026);
        const boxMat = new THREE.MeshBasicMaterial({ color: 0x181816 });
        const boxMesh = new THREE.Mesh(boxGeo, boxMat);
        boxMesh.position.set(0, 1.6, 0.016);
        anchor.add(boxMesh);
        disposables.push(boxGeo, boxMat);

        // Front painting canvas
        const artGeo = new THREE.PlaneGeometry(w, h);
        const artMat = new THREE.MeshBasicMaterial({
          map: plateTextures[pIdx],
        });
        const artMesh = new THREE.Mesh(artGeo, artMat);
        artMesh.position.set(0, 1.6, 0.031);
        artMesh.userData = {
          plateIndex: pIdx,
          isInner: false,
        };
        clickablePaintings.push(artMesh);
        anchor.add(artMesh);
        disposables.push(artGeo, artMat);

        // Museum wall plaque flush with left edge, 10cm below bottom edge
        const lblMat = new THREE.MeshBasicMaterial({
          map: plaqueTextures[pIdx],
        });
        const lblMesh = new THREE.Mesh(plaqueGeo, lblMat);
        lblMesh.position.set(
          -w * 0.5 + 0.25,
          1.6 - h * 0.5 - 0.1 - 0.125,
          0.03
        );
        anchor.add(lblMesh);
        disposables.push(lblMat);
      }
    });

    // 6. Populate Even-Indexed Inner Wall Slots (r = 7.43, angle + 0.04, facing outward!)
    for (let i = 0; i < TOTAL_SLOTS; i += 2) {
      const innerAngle = i * SLOT_STEP + 0.04;
      const pIdx = (i / 2 + 2) % plates.length;
      const plate = plates[pIdx];
      const ratio = Math.max(0.55, Math.min(1.5, plate.aspectRatio));
      const h = 1.305;
      const w = Math.min(2.35, h * ratio);

      const innerAnchor = new THREE.Group();
      const r = 7.43;
      innerAnchor.position.set(
        Math.sin(innerAngle) * r,
        0,
        Math.cos(innerAngle) * r
      );
      innerAnchor.rotation.y = innerAngle;
      scene.add(innerAnchor);

      const iLamp = new THREE.Mesh(innerLampGeo, innerLampMat);
      iLamp.position.set(0, 1.8, 0.01);
      innerAnchor.add(iLamp);

      const artGeo = new THREE.PlaneGeometry(w, h);
      const artMat = new THREE.MeshBasicMaterial({
        map: plateTextures[pIdx],
        transparent: true,
        opacity: 1,
      });
      innerFadeMaterials.push(artMat);
      const artMesh = new THREE.Mesh(artGeo, artMat);
      artMesh.position.set(0, 1.6, 0.03);
      artMesh.userData = {
        plateIndex: pIdx,
        isInner: true,
      };
      clickablePaintings.push(artMesh);
      innerAnchor.add(artMesh);
      disposables.push(artGeo, artMat);

      const lblMat = new THREE.MeshBasicMaterial({
        map: plaqueTextures[pIdx],
        transparent: true,
        opacity: 1,
      });
      innerFadeMaterials.push(lblMat);
      const lblMesh = new THREE.Mesh(plaqueGeo, lblMat);
      lblMesh.position.set(
        -w * 0.5 + 0.25,
        1.6 - h * 0.5 - 0.1 - 0.125,
        0.03
      );
      innerAnchor.add(lblMesh);
      disposables.push(lblMat);
    }

    // Raycaster & Walk Event Handlers
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let pointerInside = false;
    let isDown = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;

    let isFineMouse = false;

    function updatePointer(
      clientX: number,
      clientY: number,
      pointerType?: string
    ) {
      if (!container) return;
      isFineMouse = pointerType === "mouse";
      const rect = container.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      pointerNdc.set(nx, ny);
      navRef.current.pointerX = nx;
      navRef.current.pointerY = ny;
      pointerInside = true;

      if (cursorTipRef.current && isFineMouse) {
        const clampedX = Math.min(window.innerWidth - 116, clientX + 18);
        cursorTipRef.current.style.transform = `translate3d(${clampedX}px, ${clientY + 14}px, 0)`;
      }
    }

    function focusOnMesh(mesh: THREE.Mesh) {
      const pIdx = (mesh.userData as { plateIndex?: number }).plateIndex;
      if (pIdx === undefined) return;
      const plate = platesRef.current[pIdx];
      if (!plate) return;

      const worldPos = new THREE.Vector3();
      const worldQuat = new THREE.Quaternion();
      mesh.getWorldPosition(worldPos);
      mesh.getWorldQuaternion(worldQuat);
      const worldNormal = new THREE.Vector3(0, 0, 1)
        .applyQuaternion(worldQuat)
        .normalize();

      // Pull focus distance back proportionally on narrow portrait screens so the full 2.17m canvas frames cleanly without side cropping!
      const cw = Math.max(1, container?.clientWidth ?? window.innerWidth);
      const ch = Math.max(1, container?.clientHeight ?? window.innerHeight);
      const aspect = cw / ch;
      const focusDist =
        aspect < 0.85
          ? Math.min(3.45, 2.2 / Math.max(0.62, aspect * 1.32))
          : 2.2;
      const verticalOffset = aspect < 0.85 ? -0.28 : -0.14;

      const targetCamPos = worldPos
        .clone()
        .addScaledVector(worldNormal, focusDist);
      const targetLook = worldPos
        .clone()
        .add(new THREE.Vector3(0, verticalOffset, 0));

      navRef.current.velocity = 0;
      navRef.current.stepTargetAngle = null;
      navRef.current.userInteracted = true;
      navRef.current.focus = {
        plate,
        camPos: targetCamPos,
        lookAt: targetLook,
      };
      setFocusedPlate(plate);
    }

    function onWheel(e: WheelEvent) {
      e.preventDefault();
      if (navRef.current.focus) {
        // Scrolling while focused smoothly steps back into corridor walk!
        exitCloserFocus();
      }
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      navRef.current.userInteracted = true;
      navRef.current.stepTargetAngle = null;
      navRef.current.velocity += delta * 0.00024;
      navRef.current.velocity = Math.max(
        -0.036,
        Math.min(0.036, navRef.current.velocity)
      );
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
      updatePointer(e.clientX, e.clientY, e.pointerType);
      if (!isDown) return;

      const dx = e.clientX - lastX;
      lastX = e.clientX;
      if (Math.abs(e.clientX - downX) > 6 && navRef.current.focus) {
        exitCloserFocus();
      }
      navRef.current.userInteracted = true;
      navRef.current.stepTargetAngle = null;
      const sensitivity = e.pointerType === "touch" ? 0.0032 : 0.002;
      navRef.current.velocity = -dx * (sensitivity * 0.9);
      navRef.current.angle -= dx * sensitivity;
    }

    function onPointerUp(e: PointerEvent) {
      if (!isDown) return;
      isDown = false;
      setDragging(false);

      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist < 9) {
        updatePointer(e.clientX, e.clientY, e.pointerType);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(clickablePaintings, false);
        if (hits.length > 0) {
          focusOnMesh(hits[0].object as THREE.Mesh);
        } else if (navRef.current.focus) {
          exitCloserFocus();
        }
      }
    }

    function onPointerLeave() {
      pointerInside = false;
      isDown = false;
      setDragging(false);
      setHoveringArt(false);
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && navRef.current.focus) {
        exitCloserFocus();
      } else if (e.key === "ArrowRight") {
        stepCollection(1);
      } else if (e.key === "ArrowLeft") {
        stepCollection(-1);
      }
    }

    function onResize() {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const aspect = w / h;
      camera.aspect = aspect;
      // Widen vertical FOV smoothly on tall portrait viewports so horizontal corridor breadth stays generous
      camera.fov =
        aspect < 0.9
          ? Math.min(82, Math.round(58 / Math.pow(Math.max(0.38, aspect), 0.42)))
          : 62;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    onResize();
    container.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize, { passive: true });

    // Smooth camera & theme interpolation state
    let rafId = 0;
    const bootTimestamp = performance.now();
    const curCamPos = new THREE.Vector3(
      Math.sin(navRef.current.angle - 0.9) * 6.8,
      1.55,
      Math.cos(navRef.current.angle - 0.9) * 6.8
    );
    const curLookAt = new THREE.Vector3(
      Math.sin(navRef.current.angle + 0.32) * WALK_R,
      1.5,
      Math.cos(navRef.current.angle + 0.32) * WALK_R
    );

    const targetBg = new THREE.Color();
    const targetFloor = new THREE.Color();
    const targetOuter = new THREE.Color();
    const targetInner = new THREE.Color();

    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let lastColIdx = 0;
    let lastPltIdx = 0;

    function animate(now: number) {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = (now - bootTimestamp) * 0.001;
      const nav = navRef.current;

      // Smoothly transition dark / light archival room colors & fog
      const rm = themeRef.current === "light" ? LIGHT_ROOM : DARK_ROOM;
      targetBg.setHex(rm.bg);
      targetFloor.setHex(rm.floor);
      targetOuter.setHex(rm.outerWall);
      targetInner.setHex(rm.innerWall);

      bgColor.lerp(targetBg, 0.08);
      sceneFog.color.copy(bgColor);
      floorMat.color.lerp(targetFloor, 0.08);
      outerWallMat.color.lerp(targetOuter, 0.08);
      innerWallMat.color.lerp(targetInner, 0.08);

      const bootGlow = bootReadyRef.current ? 1 : 0.15;
      outerLampMat.opacity +=
        (rm.lampOpacity * bootGlow - outerLampMat.opacity) * 0.07;
      poolMat.opacity += (rm.poolOpacity * bootGlow - poolMat.opacity) * 0.07;

      // Walk physics + subtle idle drift (0.03 * 0.25 = 0.0075 rad/s, just like shutabug!)
      if (!nav.focus) {
        if (nav.stepTargetAngle !== null) {
          const diff = normalizeAngle(nav.stepTargetAngle - nav.angle);
          nav.angle += diff * 0.085;
          if (Math.abs(diff) < 0.0015) {
            nav.angle = nav.stepTargetAngle;
            nav.stepTargetAngle = null;
          }
        } else if (!isDown) {
          if (!nav.userInteracted && bootReadyRef.current) {
            nav.angle += 0.00014;
          }
          nav.angle += nav.velocity;
          nav.velocity *= 0.92;
          if (Math.abs(nav.velocity) < 0.00001) nav.velocity = 0;
        }
      }

      smoothPtrX += (nav.pointerX - smoothPtrX) * 0.065;
      smoothPtrY += (nav.pointerY - smoothPtrY) * 0.065;

      if (nav.focus) {
        // Glide camera smoothly to 2.2m in front of the selected artwork
        curCamPos.lerp(nav.focus.camPos, 0.085);
        curLookAt.lerp(nav.focus.lookAt, 0.085);
      } else {
        // Exact shutabug corridor walk formula:
        // eye = (9.7 * sin(a), 1.55 + 0.012 * sin(1.4 * t), 9.7 * cos(a))
        // lookAt = (9.7 * sin(a + 0.32 + 0.25 * ptr.x), 1.5 + 0.25 * ptr.y, 9.7 * cos(a + 0.32 + 0.25 * ptr.x))
        const eyeY = 1.55 + 0.012 * Math.sin(1.4 * elapsed);
        const desiredPos = new THREE.Vector3(
          WALK_R * Math.sin(nav.angle),
          eyeY,
          WALK_R * Math.cos(nav.angle)
        );

        const c = nav.angle + 0.32 + 0.18 * smoothPtrX;
        const desiredLook = new THREE.Vector3(
          WALK_R * Math.sin(c),
          1.5 + 0.16 * smoothPtrY,
          WALK_R * Math.cos(c)
        );

        curCamPos.lerp(desiredPos, 0.08);
        curLookAt.lerp(desiredLook, 0.09);
      }

      camera.position.copy(curCamPos);
      camera.lookAt(curLookAt);

      // Exact shutabug inner wall proximity fade: u = smoothstep(7.4 + 0.2, 7.4 + 1.8, hypot(cam.x, cam.z))
      const camRadial = Math.hypot(camera.position.x, camera.position.z);
      const innerAlpha = smoothstep(INNER_R + 0.2, INNER_R + 1.8, camRadial);
      innerFadeMaterials.forEach((m) => {
        m.opacity = innerAlpha;
      });
      innerLampMat.opacity = outerLampMat.opacity * innerAlpha;

      // Sync bottom-center HUD with the artwork/collection currently passing in front of the viewer
      const gazeWallAngle = nav.angle + 0.44;
      let bestDist = Infinity;
      let nearestSlot = OUTER_SLOTS[1];
      for (const s of OUTER_SLOTS) {
        const d = Math.abs(normalizeAngle(gazeWallAngle - s.angle));
        if (d < bestDist) {
          bestDist = d;
          nearestSlot = s;
        }
      }
      if (nearestSlot.collectionIndex !== lastColIdx) {
        lastColIdx = nearestSlot.collectionIndex;
        setActiveCollectionIdx(nearestSlot.collectionIndex);
      }
      if (
        nearestSlot.plateIndex !== undefined &&
        nearestSlot.plateIndex !== lastPltIdx
      ) {
        lastPltIdx = nearestSlot.plateIndex;
        setActivePlateIdx(nearestSlot.plateIndex);
      }

      // Raycast hover cursor pill (fine mouse pointers only)
      if (pointerInside && isFineMouse && !isDown && !nav.focus) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(clickablePaintings, false);
        setHoveringArt(hits.length > 0);
      } else {
        setHoveringArt(false);
      }

      renderer.render(scene, camera);
    }

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [collections, exitCloserFocus, plates, stepCollection]);

  const activeCollection =
    collections[activeCollectionIdx] ?? collections[0];
  const activePlate =
    focusedPlate ?? plates[activePlateIdx] ?? plates[0];
  const copy = dict.gallery;
  const isLight = theme === "light";

  return (
    <div className="relative h-dvh w-full overflow-hidden select-none">
      {/* Full-Bleed Three.js Rotunda Gallery (touch-none enables smooth 1-finger drag on mobile!) */}
      <div
        ref={stageRef}
        className={`h-full w-full touch-none ${
          hoveringArt
            ? "cursor-pointer"
            : dragging
              ? "cursor-grabbing"
              : "cursor-grab"
        }`}
      />

      {/* Floating Black Pill Cursor Tooltip ("LOOK CLOSER") */}
      <div
        ref={cursorTipRef}
        aria-hidden="true"
        className={`voice-chrome pointer-events-none fixed top-0 left-0 z-30 rounded-full bg-[#0b0b0b] px-3 py-1 text-[10px] text-white shadow-md transition-opacity duration-150 ${
          hoveringArt && !dragging ? "opacity-100" : "opacity-0"
        }`}
      >
        {copy.cursorTip}
      </div>

      {/* Bottom-Center Synchronized Gallery Caption / Closer Focus HUD */}
      {focusedPlate ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center bg-gradient-to-t from-black/92 via-black/78 to-transparent px-5 pt-20 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-white">
          <div className="voice-chrome text-white/75">{focusedPlate.meta}</div>
          <h1 className="voice-display mt-1.5 max-w-[34rem] text-[clamp(1.45rem,3.1vw,2.45rem)] text-balance text-white">
            {focusedPlate.title}
          </h1>
          <p className="voice-serif mt-1.5 max-w-lg text-[14.5px] leading-snug text-balance text-white/90 sm:text-[15px]">
            {focusedPlate.desc}
          </p>

          <div className="pointer-events-auto mt-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            <button
              type="button"
              onClick={exitCloserFocus}
              className="voice-chrome inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-[11px] text-white transition-opacity hover:opacity-70"
            >
              <span className="border-b border-white pb-0.5">
                {copy.stepBack}
              </span>
            </button>

            {focusedPlate.liveEmbeddable && focusedPlate.url ? (
              <button
                type="button"
                onClick={() => onOpenLiveSandbox(focusedPlate)}
                className="voice-chrome inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-[11px] text-white transition-opacity hover:opacity-70"
              >
                <Play className="h-2.5 w-2.5 fill-current" />
                <span className="border-b border-white pb-0.5">
                  {copy.tryLive}
                </span>
              </button>
            ) : null}

            {focusedPlate.url ? (
              <a
                href={focusedPlate.url}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-chrome inline-flex min-h-10 items-center text-[11px] text-white/90 transition-opacity hover:opacity-70"
              >
                <span className="border-b border-white/65 pb-0.5">
                  {copy.launchSite}
                </span>
              </a>
            ) : focusedPlate.repoUrl ? (
              <a
                href={focusedPlate.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="voice-chrome inline-flex min-h-10 items-center text-[11px] text-white/90 transition-opacity hover:opacity-70"
              >
                <span className="border-b border-white/65 pb-0.5">
                  {copy.viewSource}
                </span>
              </a>
            ) : null}
          </div>

          <button
            type="button"
            onClick={exitCloserFocus}
            aria-label="Close closer view"
            className="group pointer-events-auto fixed top-[calc(var(--bar-h)+0.6rem)] left-[var(--edge)] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#242423]/88 text-white backdrop-blur-md transition-colors hover:bg-[#111110]"
          >
            <X className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
          </button>
        </div>
      ) : activeCollection ? (
        <div
          className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center px-4 pt-12 pb-[max(1.1rem,env(safe-area-inset-bottom))] text-center md:pb-6 ${
            isLight
              ? "bg-gradient-to-t from-[#eae8e2]/88 via-[#eae8e2]/40 to-transparent text-[#111110] md:bg-none"
              : "bg-gradient-to-t from-black/75 via-black/32 to-transparent text-white md:bg-none"
          }`}
        >
          <div className="voice-chrome opacity-70">{copy.walkingPast}</div>

          {/* Mobile includes 40x40 ← / → stepper buttons flanking the title */}
          <div className="mt-1.5 flex w-full max-w-md items-center justify-between gap-3 md:justify-center">
            <button
              type="button"
              onClick={() => stepCollection(-1)}
              aria-label={copy.prevAria}
              className="pointer-events-auto flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#3a3a38]/80 text-white backdrop-blur-md md:hidden"
            >
              <ArrowLeft className="h-4 w-4 stroke-[1.5]" />
            </button>

            <h1 className="voice-display text-[clamp(1.5rem,3.4vw,2.65rem)] text-balance">
              {activeCollection.title}
            </h1>

            <button
              type="button"
              onClick={() => stepCollection(1)}
              aria-label={copy.nextAria}
              className="pointer-events-auto flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#3a3a38]/80 text-white backdrop-blur-md md:hidden"
            >
              <ArrowRight className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>

          <div className="pointer-events-auto mt-0.5 flex items-center gap-6">
            <button
              type="button"
              onClick={() => onOpenLiveSandbox(activePlate)}
              className="voice-chrome inline-flex min-h-10 cursor-pointer items-center text-[11px] transition-opacity hover:opacity-65"
            >
              <span className="border-b border-current pb-0.5">
                {copy.enterWork}
              </span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Bottom-Right Circular Stepper Buttons & Chrome Instructions (shutabug charcoal circles) */}
      <div className="fixed right-[var(--edge)] bottom-6 z-20 hidden flex-col items-end gap-3 md:flex">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => stepCollection(-1)}
            aria-label={copy.prevAria}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#3a3a38]/75 text-white backdrop-blur-md transition-colors hover:bg-[#1f1f1e]/90"
          >
            <ArrowLeft className="h-4 w-4 stroke-[1.5]" />
          </button>
          <button
            type="button"
            onClick={() => stepCollection(1)}
            aria-label={copy.nextAria}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#3a3a38]/75 text-white backdrop-blur-md transition-colors hover:bg-[#1f1f1e]/90"
          >
            <ArrowRight className="h-4 w-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="voice-chrome space-y-1 text-right text-[10px] text-[#8a8a84] mix-blend-difference">
          <div>{copy.scrollHintLine1}</div>
          <div>{copy.scrollHintLine2}</div>
        </div>
      </div>
    </div>
  );
}
