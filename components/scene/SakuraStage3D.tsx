"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import type { SakuraAtmosphere } from "@/lib/i18n";
import type {
  BreezeBurstEvent,
  StageRouteMode,
} from "@/components/site/SiteExperienceContext";

interface SakuraStage3DProps {
  /** Continuous full-page bloom progress in [0, 1] */
  progressRef: MutableRefObject<number>;
  /** Interactive breeze burst trigger */
  breezeRef: MutableRefObject<BreezeBurstEvent>;
  atmosphere: SakuraAtmosphere;
  routeMode: StageRouteMode;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createSoftGlowTexture(
  innerColor: [number, number, number],
  outerColor: [number, number, number],
  innerAlpha = 0.85,
  midStop = 0.36
) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(
      0,
      `rgba(${innerColor[0]},${innerColor[1]},${innerColor[2]},${innerAlpha})`
    );
    grad.addColorStop(
      midStop,
      `rgba(${outerColor[0]},${outerColor[1]},${outerColor[2]},${innerAlpha * 0.36})`
    );
    grad.addColorStop(
      0.72,
      `rgba(${outerColor[0]},${outerColor[1]},${outerColor[2]},${innerAlpha * 0.08})`
    );
    grad.addColorStop(1, `rgba(${outerColor[0]},${outerColor[1]},${outerColor[2]},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Subtly cupped 3D quad for photographic sakura petals */
function createCuppedPetalGeometry(size = 0.2) {
  const geo = new THREE.PlaneGeometry(size, size, 4, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i) / (size * 0.5);
    const y = pos.getY(i) / (size * 0.5);
    const cupZ = (x * x * 0.32 - y * y * 0.14) * size * 0.28;
    pos.setZ(i, cupZ);
  }
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// CUSTOM GLSL SHADER 1: ANCIENT CHERRY TREE DUAL-ATMOSPHERE METAMORPHOSIS
// - Night (夜樱): Kyoto warm golden lantern uplight + cool moonlit sakura rim
// - Dawn  (晨樱): Luminous Echizen-washi spring mist (soft misty ink bark,
//                 ethereal translucent pink-white blossoms, never dark/muddy!)
// ============================================================================
const TREE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uBreeze;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Trunk & lower limbs stay grounded; upper canopy breathes softly with spring air & breeze bursts
    float heightMask = smoothstep(0.30, 0.94, uv.y);
    float ambientSway = sin(uTime * 0.72 + pos.x * 0.34) * 0.014;
    float gustSway = sin(uTime * 2.1 + pos.y * 0.45) * 0.032 * uBreeze;
    pos.x += (ambientSway + gustSway) * heightMask;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const TREE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uEarlyMap;
  uniform sampler2D uFullMap;
  uniform float uProgress;
  uniform float uDawnMix;
  uniform float uOpacity;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p *= 2.08;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec4 earlyTex = texture2D(uEarlyMap, vUv);
    vec4 fullTex = texture2D(uFullMap, vUv);

    // Organic fractal bloom frontier radiating gracefully from the heart of the boughs
    vec2 heart = vec2(0.38, 0.34);
    float distHeart = length((vUv - heart) * vec2(1.02, 1.10));
    float organicNoise = fbm(vUv * 8.5) * 0.28 + fbm(vUv * 22.0) * 0.09;
    float bloomField = distHeart + organicNoise - 0.14;

    // Dawn starts slightly fuller & airier at 0% so light mode always feels alive & spring-like
    float effectiveProgress = mix(uProgress, max(uProgress, 0.28), uDawnMix);
    float waveFront = mix(0.28, 1.28, smoothstep(0.0, 0.82, effectiveProgress));
    float bloomMix = smoothstep(bloomField - 0.22, bloomField + 0.16, waveFront);

    float wakingCore = smoothstep(0.62, 0.10, bloomField) * mix(0.54, 0.72, uDawnMix);
    float finalBloom = clamp(max(bloomMix, wakingCore), 0.0, 1.0);

    float frontierBand = smoothstep(0.0, 0.45, bloomMix) * (1.0 - smoothstep(0.55, 1.0, bloomMix));
    float activeBloom = frontierBand * smoothstep(0.02, 0.14, uProgress) * (1.0 - smoothstep(0.84, 0.99, uProgress));

    float outAlpha = max(mix(earlyTex.a, fullTex.a, finalBloom), earlyTex.a * 0.92);
    if (outAlpha < 0.02) discard;

    float fullWeight = clamp(finalBloom * smoothstep(0.04, 0.30, fullTex.a), 0.0, 1.0);
    vec3 col = mix(earlyTex.rgb, fullTex.rgb, fullWeight);

    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    float petalMask = smoothstep(0.28, 0.62, luma);

    // === DAWN (晨樱) GRADING: Soft Kyoto Morning Mist on Washi Paper ===
    // Gently lift harsh black bark shadows into warm misty plum-taupe & brighten cherry clouds
    vec3 mistyBark = mix(col, col * vec3(1.12, 1.02, 1.04) + vec3(0.18, 0.14, 0.16), 0.56);
    vec3 sunlitBlossom = col * vec3(1.12, 0.96, 1.02) + vec3(0.11, 0.055, 0.075);
    vec3 dawnCol = mix(mistyBark, sunlitBlossom, petalMask);
    // Warm morning atmospheric veil rising softly from base
    float mistLift = smoothstep(0.85, 0.0, vUv.y) * 0.14;
    dawnCol = mix(dawnCol, vec3(0.965, 0.937, 0.914), mistLift);
    dawnCol += vec3(0.06, 0.03, 0.045) * petalMask * (0.32 + uProgress * 0.68);

    // === NIGHT (夜樱) GRADING: Kyoto Golden Lantern Uplight + Moonlit Rim ===
    float lanternDist = length((vUv - vec2(0.34, 0.06)) * vec2(1.15, 0.90));
    float lanternFalloff = exp(-lanternDist * (1.42 - uProgress * 0.34));
    float moonRim = smoothstep(0.30, 0.92, vUv.y) * petalMask;

    vec3 nightBase = col * vec3(0.82, 0.70, 0.82);
    // Subtle golden-rose lantern glow kissing the inner boughs
    vec3 lanternLight = col * vec3(1.30, 0.96, 0.92) * lanternFalloff * (0.64 + uProgress * 0.42);
    // Silvery sakura moonlight across upper crown
    vec3 moonLight = col * vec3(0.62, 0.50, 0.64) * moonRim * (0.56 + uProgress * 0.46);
    vec3 nightCol = nightBase + lanternLight + moonLight;

    vec3 graded = mix(nightCol, dawnCol, uDawnMix);

    // Delicate luminous bloom-frontier shimmer
    graded += mix(vec3(0.26, 0.16, 0.20), vec3(0.14, 0.07, 0.10), uDawnMix) * activeBloom * petalMask;

    gl_FragColor = vec4(graded, outAlpha * uOpacity);
  }
`;

// ============================================================================
// CUSTOM GLSL SHADER 2: FOREGROUND OVERHANGING PHOTOGRAPHIC CHERRY BOUGHS
// ============================================================================
const OVERHANG_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uBreeze;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float hangWeight = smoothstep(0.98, 0.1, uv.y);
    float sway = (sin(uTime * 0.82 + uPhase) * 0.026) + (sin(uTime * 2.2 + uPhase) * 0.045 * uBreeze);
    pos.x += sway * hangWeight;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const OVERHANG_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uDawnMix;
  uniform float uOpacity;
  uniform float uProgress;

  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.025) discard;

    vec3 col = tex.rgb;
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    float petalMask = smoothstep(0.34, 0.66, luma);

    vec3 dawnBark = col * vec3(1.06, 0.98, 1.0) + vec3(0.12, 0.09, 0.11);
    vec3 dawnPetal = col * vec3(1.08, 0.96, 1.01) + vec3(0.06, 0.03, 0.04);
    vec3 dawnCol = mix(dawnBark, dawnPetal, petalMask);

    vec3 nightCol = col * vec3(0.88, 0.74, 0.86) + col * vec3(0.36, 0.24, 0.28) * petalMask * (0.55 + uProgress * 0.45);

    vec3 graded = mix(nightCol, dawnCol, uDawnMix);
    float topFeather = smoothstep(1.0, 0.94, vUv.y);
    gl_FragColor = vec4(graded, tex.a * uOpacity * topFeather);
  }
`;

interface DriftingPetalState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scale: number;
  phase: number;
}

export function SakuraStage3D({
  progressRef,
  breezeRef,
  atmosphere,
  routeMode,
}: SakuraStage3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const atmosphereRef = useRef<SakuraAtmosphere>(atmosphere);
  const routeModeRef = useRef<StageRouteMode>(routeMode);

  useEffect(() => {
    atmosphereRef.current = atmosphere;
  }, [atmosphere]);

  useEffect(() => {
    routeModeRef.current = routeMode;
  }, [routeMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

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

    const initCompact = window.innerWidth < 768;
    const initAspect = window.innerWidth / Math.max(window.innerHeight, 1);

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, initCompact ? 1.75 : 2)
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, initAspect, 0.1, 60);
    camera.position.set(
      initCompact ? 0 : 0.1,
      initCompact ? 0.08 : 0.14,
      initCompact ? 10.2 : 10.0
    );

    const disposables: THREE.BufferGeometry[] = [];
    const textures: THREE.Texture[] = [];
    const rand = createSeededRandom(20260430);

    // =========================================================================
    // LAYER 0: CELESTIAL MOONLIGHT / LANTERN GLOW & SPRING SUN-MIST
    // =========================================================================
    const moonTexture = createSoftGlowTexture(
      [255, 240, 246],
      [234, 178, 204],
      0.62,
      0.38
    );
    const lanternTexture = createSoftGlowTexture(
      [255, 232, 194],
      [232, 178, 134],
      0.52,
      0.4
    );
    const moteTexture = createSoftGlowTexture(
      [255, 248, 244],
      [246, 206, 172],
      0.92,
      0.34
    );
    textures.push(moonTexture, lanternTexture, moteTexture);

    const moonMat = new THREE.SpriteMaterial({
      map: moonTexture,
      color: new THREE.Color(0xf8dce8),
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const moonSprite = new THREE.Sprite(moonMat);
    moonSprite.scale.set(7.6, 7.6, 1);
    moonSprite.position.set(-2.5, 1.4, -5.4);
    scene.add(moonSprite);

    // Warm Kyoto lantern uplight behind lower trunk (Night) / soft sunrise blush (Dawn)
    const lanternMat = new THREE.SpriteMaterial({
      map: lanternTexture,
      color: new THREE.Color(0xf0c994),
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lanternSprite = new THREE.Sprite(lanternMat);
    lanternSprite.scale.set(9.2, 7.4, 1);
    lanternSprite.position.set(-2.6, -1.6, -4.6);
    scene.add(lanternSprite);

    // Soft Dawn morning blush wash (uses NormalBlending so it looks luminous on light washi!)
    const dawnMistMat = new THREE.SpriteMaterial({
      map: moonTexture,
      color: new THREE.Color(0xf9d8e4),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const dawnMistSprite = new THREE.Sprite(dawnMistMat);
    dawnMistSprite.scale.set(12.8, 10.2, 1);
    dawnMistSprite.position.set(-2.2, 0.8, -5.0);
    scene.add(dawnMistSprite);

    // =========================================================================
    // LOAD HIGH-RES PHOTOGRAPHIC CHERRY PLATES (/sakura/*.webp)
    // =========================================================================
    const loader = new THREE.TextureLoader();
    let loadedPlates = 0;
    let stageFade = 0;

    function configurePhotoTex(tex: THREE.Texture) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      textures.push(tex);
      return tex;
    }

    const earlyTex = configurePhotoTex(
      loader.load("/sakura/tree-early.webp", () => {
        loadedPlates += 1;
      })
    );
    const fullTex = configurePhotoTex(
      loader.load("/sakura/tree-full.webp", () => {
        loadedPlates += 1;
      })
    );
    const overhangTex = configurePhotoTex(
      loader.load("/sakura/overhang.webp")
    );
    const petalTex = configurePhotoTex(loader.load("/sakura/petal.webp"));

    // =========================================================================
    // LAYER 1: ANCIENT CHERRY TREE
    // =========================================================================
    const treeGeo = new THREE.PlaneGeometry(8.8, 6.6, 16, 12);
    disposables.push(treeGeo);

    const treeUniforms = {
      uEarlyMap: { value: earlyTex },
      uFullMap: { value: fullTex },
      uProgress: { value: clamp01(progressRef.current) },
      uTime: { value: 0 },
      uBreeze: { value: 0 },
      uDawnMix: { value: atmosphereRef.current === "dawn" ? 1 : 0 },
      uOpacity: { value: 0 },
    };

    const treeMat = new THREE.ShaderMaterial({
      vertexShader: TREE_VERTEX_SHADER,
      fragmentShader: TREE_FRAGMENT_SHADER,
      uniforms: treeUniforms,
      transparent: true,
      depthWrite: false,
    });

    const treeMesh = new THREE.Mesh(treeGeo, treeMat);
    treeMesh.position.set(
      initCompact ? 0.15 : -3.12,
      initCompact ? 0.45 : -0.52,
      0
    );
    const initTreeScale = initCompact
      ? Math.max(0.84, Math.min(0.98, initAspect * 1.95))
      : Math.max(0.86, Math.min(0.98, initAspect * 0.6));
    treeMesh.scale.setScalar(initTreeScale);
    scene.add(treeMesh);

    // =========================================================================
    // LAYER 2: FOREGROUND OVERHANGING CHERRY BOUGHS
    // =========================================================================
    const overhangGeo = new THREE.PlaneGeometry(7.2, 4.05, 12, 8);
    disposables.push(overhangGeo);

    const overhangRightUniforms = {
      uMap: { value: overhangTex },
      uTime: { value: 0 },
      uPhase: { value: 0.4 },
      uBreeze: { value: 0 },
      uDawnMix: { value: atmosphereRef.current === "dawn" ? 1 : 0 },
      uOpacity: { value: 0 },
      uProgress: { value: 0 },
    };
    const overhangRightMat = new THREE.ShaderMaterial({
      vertexShader: OVERHANG_VERTEX_SHADER,
      fragmentShader: OVERHANG_FRAGMENT_SHADER,
      uniforms: overhangRightUniforms,
      transparent: true,
      depthWrite: false,
    });
    const overhangRight = new THREE.Mesh(overhangGeo, overhangRightMat);
    overhangRight.position.set(2.6, 4.9, 1.8);
    scene.add(overhangRight);

    const overhangLeftUniforms = {
      uMap: { value: overhangTex },
      uTime: { value: 0 },
      uPhase: { value: 2.3 },
      uBreeze: { value: 0 },
      uDawnMix: { value: atmosphereRef.current === "dawn" ? 1 : 0 },
      uOpacity: { value: 0 },
      uProgress: { value: 0 },
    };
    const overhangLeftMat = new THREE.ShaderMaterial({
      vertexShader: OVERHANG_VERTEX_SHADER,
      fragmentShader: OVERHANG_FRAGMENT_SHADER,
      uniforms: overhangLeftUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const overhangLeft = new THREE.Mesh(overhangGeo, overhangLeftMat);
    overhangLeft.scale.set(-0.86, 0.86, 1);
    overhangLeft.position.set(-2.6, 4.9, 1.4);
    scene.add(overhangLeft);

    // =========================================================================
    // LAYER 3: 170 PHOTOGRAPHIC 3D TUMBLING SAKURA PETALS
    // =========================================================================
    const PETAL_COUNT = 170;
    const petalGeo = createCuppedPetalGeometry(0.21);
    disposables.push(petalGeo);

    const petalMat = new THREE.MeshBasicMaterial({
      map: petalTex,
      color: new THREE.Color(0xfff4f8),
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
    petalMesh.frustumCulled = false;
    scene.add(petalMesh);

    const initSpanX = initCompact ? 3.1 : 8.0;
    const petals: DriftingPetalState[] = Array.from(
      { length: PETAL_COUNT },
      (_, idx) => {
        const isFront = idx % 3 === 0;
        return {
          x: -initSpanX + rand() * initSpanX * 2,
          y: -4.2 + rand() * 9.8,
          z: isFront ? 1.1 + rand() * 1.9 : -2.6 + rand() * 3.4,
          vx: 0.26 + rand() * 0.4,
          vy: -(0.2 + rand() * 0.32),
          rx: rand() * Math.PI * 2,
          ry: rand() * Math.PI * 2,
          rz: rand() * Math.PI * 2,
          vrx: (rand() - 0.5) * 1.4,
          vry: (rand() - 0.5) * 1.6,
          vrz: (rand() - 0.5) * 1.1,
          scale: (isFront ? 0.7 : 0.54) + (idx % 6) * 0.08,
          phase: rand() * Math.PI * 2,
        };
      }
    );

    // Luminous warm golden lantern + pearl sakura motes
    const moteCount = 110;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = -8.0 + rand() * 16.0;
      motePositions[i * 3 + 1] = -4.0 + rand() * 9.4;
      motePositions[i * 3 + 2] = -3.6 + rand() * 5.0;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(motePositions, 3)
    );
    disposables.push(moteGeo);

    const moteMat = new THREE.PointsMaterial({
      size: 0.085,
      map: moteTexture,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(0xf7dfb8),
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    const dummy = new THREE.Object3D();
    const pointer = { nx: 0, ny: 0, sx: 0, sy: 0 };

    function onPointerMove(event: PointerEvent) {
      pointer.nx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.ny = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    }

    function onResize() {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, w < 768 ? 1.75 : 2)
      );
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const nightPetalTint = new THREE.Color(0xf7dde8);
    const dawnPetalTint = new THREE.Color(0xffeff5);
    const nightMote = new THREE.Color(0xf5dcba);
    const dawnMote = new THREE.Color(0xc96c8e);

    let smoothP = clamp01(progressRef.current);
    let windGust = 0;
    let signedGust = 0;
    let clickBreeze = 0;
    let lastBreezeSeq = breezeRef.current.seq;
    let dawnBlend = atmosphereRef.current === "dawn" ? 1 : 0;

    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const currentLook = new THREE.Vector3(0, initCompact ? -0.1 : 0.08, 0);
    const clock = new THREE.Clock();
    let rafId = 0;

    function animate() {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = prefersReducedMotion ? 1.5 : clock.elapsedTime;

      const targetDawn = atmosphereRef.current === "dawn" ? 1 : 0;
      dawnBlend += (targetDawn - dawnBlend) * 0.085;
      const isDawn = targetDawn === 1;
      const mode = routeModeRef.current;

      if (loadedPlates >= 2) {
        stageFade = Math.min(1, stageFade + dt * 3.2);
      } else {
        stageFade = Math.min(0.68, stageFade + dt * 0.85);
      }

      // Check for interactive click breeze bursts
      if (breezeRef.current.seq !== lastBreezeSeq) {
        lastBreezeSeq = breezeRef.current.seq;
        clickBreeze = Math.min(1.45, clickBreeze + 0.95);
      }
      clickBreeze *= Math.exp(-dt * 1.85);

      const targetP = clamp01(progressRef.current);
      const deltaP = targetP - smoothP;
      smoothP += deltaP * 0.085;
      const p = smoothP;

      const rawGust = Math.min(1.2, Math.abs(deltaP) * 10.5 + clickBreeze * 0.85);
      windGust += (rawGust - windGust) * (rawGust > windGust ? 0.16 : 0.05);
      const targetSigned = Math.max(
        -0.95,
        Math.min(0.95, deltaP * 10 + clickBreeze * 0.45)
      );
      signedGust += (targetSigned - signedGust) * 0.09;

      pointer.sx += (pointer.nx - pointer.sx) * 0.04;
      pointer.sy += (pointer.ny - pointer.sy) * 0.04;

      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      const aspect = w / h;
      const isCompact = w < 768;

      const pBloom = smoothstep(0.0, 0.85, p);

      // =======================================================================
      // 1. ROUTE-AWARE POISED CHERRY TREE COMPOSITION
      // =======================================================================
      const baseScale = isCompact
        ? Math.max(0.84, Math.min(0.98, aspect * 1.95))
        : Math.max(0.86, Math.min(0.98, aspect * 0.6));

      let targetTreeX: number;
      let targetTreeY: number;
      let targetTreeScale: number;

      if (isCompact) {
        // Mobile Kakemono composition: canopy crowns upper half, seamless mist below
        targetTreeX = lerp(0.18, 0.06, pBloom);
        targetTreeY =
          mode === "home"
            ? lerp(0.46, -0.35, pBloom)
            : mode === "about"
              ? 0.36
              : -0.25;
        targetTreeScale = baseScale * lerp(0.96, 1.05, pBloom);
      } else if (mode === "projects") {
        // Calmly tucked to far left on Archive page so exhibition grid/index stays airy
        targetTreeX = -3.45;
        targetTreeY = -0.78;
        targetTreeScale = baseScale * 0.96;
      } else if (mode === "about") {
        // Classic byōbu folding-screen framing on left half beside Colophon dossier
        targetTreeX = -2.55;
        targetTreeY = -0.58;
        targetTreeScale = baseScale * 1.04;
      } else {
        targetTreeX = lerp(-3.12, -2.38, pBloom);
        targetTreeY = lerp(-0.52, -0.74, pBloom);
        targetTreeScale = baseScale * lerp(0.98, 1.05, pBloom);
      }

      treeMesh.position.x += (targetTreeX - treeMesh.position.x) * 0.065;
      treeMesh.position.y += (targetTreeY - treeMesh.position.y) * 0.065;
      treeMesh.scale.setScalar(
        treeMesh.scale.x + (targetTreeScale - treeMesh.scale.x) * 0.065
      );

      treeUniforms.uProgress.value = p;
      treeUniforms.uTime.value = elapsed;
      treeUniforms.uBreeze.value = clickBreeze;
      treeUniforms.uDawnMix.value = dawnBlend;
      treeUniforms.uOpacity.value = stageFade;

      // =======================================================================
      // 2. FOREGROUND OVERHANGING BOUGHS
      // =======================================================================
      const overRightEnter =
        mode === "projects" ? 0.35 : smoothstep(0.12, 0.56, p);
      const overLeftEnter =
        mode === "projects" ? 0.25 : smoothstep(0.28, 0.76, p);

      const orScale = isCompact ? 0.62 : 0.88;
      overhangRight.scale.setScalar(orScale);
      overhangRight.position.set(
        isCompact
          ? lerp(2.0, 0.55, overRightEnter) + pointer.sx * 0.14
          : lerp(4.8, 2.55, overRightEnter) + pointer.sx * 0.18,
        isCompact
          ? lerp(4.3, 2.32, overRightEnter) - pointer.sy * 0.09
          : lerp(4.6, 2.15, overRightEnter) - pointer.sy * 0.11,
        1.8
      );
      overhangRightUniforms.uTime.value = elapsed;
      overhangRightUniforms.uBreeze.value = clickBreeze;
      overhangRightUniforms.uDawnMix.value = dawnBlend;
      overhangRightUniforms.uProgress.value = p;
      overhangRightUniforms.uOpacity.value =
        overRightEnter * stageFade * (mode === "projects" ? 0.48 : 0.85);

      const olScale = isCompact ? 0.52 : 0.76;
      overhangLeft.scale.set(-olScale, olScale, 1);
      overhangLeft.position.set(
        isCompact
          ? lerp(-2.2, -0.78, overLeftEnter) + pointer.sx * 0.1
          : lerp(-5.0, -3.15, overLeftEnter) + pointer.sx * 0.15,
        isCompact
          ? lerp(4.5, 2.5, overLeftEnter) - pointer.sy * 0.08
          : lerp(4.8, 2.32, overLeftEnter) - pointer.sy * 0.09,
        1.4
      );
      overhangLeftUniforms.uTime.value = elapsed;
      overhangLeftUniforms.uBreeze.value = clickBreeze;
      overhangLeftUniforms.uDawnMix.value = dawnBlend;
      overhangLeftUniforms.uProgress.value = p;
      overhangLeftUniforms.uOpacity.value =
        overLeftEnter * stageFade * (mode === "projects" ? 0.42 : 0.78);

      // =======================================================================
      // 3. SERENE CAMERA & CELESTIAL ATMOSPHERE
      // =======================================================================
      const camX = isCompact ? 0 : lerp(0.1, 0.0, pBloom);
      const camY = isCompact
        ? lerp(0.06, 0.2, pBloom)
        : lerp(0.14, 0.26, pBloom);
      const camZ = isCompact
        ? lerp(10.2, 9.7, pBloom)
        : lerp(10.0, 9.6, pBloom);

      desiredPos.set(camX + pointer.sx * 0.14, camY - pointer.sy * 0.08, camZ);
      desiredLook.set(
        isCompact ? 0 : 0.04,
        isCompact ? lerp(-0.1, 0.04, pBloom) : lerp(0.08, 0.18, pBloom),
        0
      );
      camera.position.lerp(desiredPos, 0.075);
      currentLook.lerp(desiredLook, 0.075);
      camera.lookAt(currentLook);

      // Night moonlight & Kyoto lantern glow fade cleanly out in Dawn mode; Dawn sunrise blush fades in
      const nightFactor = 1 - dawnBlend;
      moonMat.opacity = nightFactor * lerp(0.32, 0.56, p) * stageFade;
      const moonS = lerp(6.8, 8.8, p);
      moonSprite.scale.set(moonS, moonS, 1);
      moonSprite.position.set(
        lerp(-2.5, -1.4, p) + pointer.sx * 0.12,
        lerp(1.4, 2.1, p) - pointer.sy * 0.08,
        -5.4
      );

      lanternMat.opacity = nightFactor * lerp(0.24, 0.38, p) * stageFade;
      lanternSprite.position.set(
        lerp(-2.6, -2.0, p),
        lerp(-1.5, -1.1, p),
        -4.6
      );

      dawnMistMat.opacity = dawnBlend * lerp(0.34, 0.52, p) * stageFade;
      dawnMistSprite.position.set(
        lerp(-2.2, -1.4, p) + pointer.sx * 0.1,
        lerp(0.6, 1.1, p),
        -5.0
      );

      // =======================================================================
      // 4. 3D TUMBLING SAKURA PETALS + LANTERN DUST MOTES
      // =======================================================================
      petalMat.color.lerp(isDawn ? dawnPetalTint : nightPetalTint, 0.09);
      moteMat.color.lerp(isDawn ? dawnMote : nightMote, 0.09);
      moteMat.opacity +=
        ((isDawn ? lerp(0.14, 0.28, p) : lerp(0.32, 0.62, p)) -
          moteMat.opacity) *
        0.09;

      const driftIntensity = clamp01(
        lerp(0.18, 1.0, smoothstep(0.02, 0.84, p)) +
          windGust * 0.25 +
          clickBreeze * 0.35
      );
      const windStep = prefersReducedMotion
        ? 0
        : dt * (0.5 + driftIntensity * 0.85 + windGust * 1.1 + clickBreeze * 1.2);
      const spanX = isCompact ? 3.2 : 8.2;

      for (let i = 0; i < PETAL_COUNT; i += 1) {
        const pt = petals[i];
        pt.x +=
          (pt.vx * (0.62 + driftIntensity * 0.72) +
            Math.sin(elapsed * 0.95 + pt.phase) * 0.2 +
            signedGust * 0.55) *
          windStep;
        pt.y +=
          (pt.vy * (0.62 + driftIntensity * 0.5) +
            Math.cos(elapsed * 0.8 + pt.phase) * 0.12 -
            signedGust * 0.22) *
          windStep;
        pt.rx += (pt.vrx + signedGust * 0.65) * windStep * 0.82;
        pt.ry += (pt.vry + signedGust * 0.75) * windStep * 0.86;
        pt.rz += pt.vrz * windStep * 0.74;

        if (pt.x > spanX || pt.x < -spanX - 1.2 || pt.y < -4.2 || pt.y > 6.2) {
          pt.x = -spanX + Math.random() * (spanX * 1.85);
          pt.y = 3.8 + Math.random() * 2.0;
          pt.z =
            i % 3 === 0 ? 1.1 + Math.random() * 1.9 : -2.6 + Math.random() * 3.4;
        }

        const threshold = i / PETAL_COUNT;
        const reveal = smoothstep(
          threshold * 0.86,
          threshold * 0.86 + 0.14,
          driftIntensity
        );
        dummy.position.set(pt.x, pt.y, pt.z);
        dummy.rotation.set(pt.rx, pt.ry, pt.rz);
        dummy.scale.setScalar(pt.scale * reveal);
        dummy.updateMatrix();
        petalMesh.setMatrixAt(i, dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;

      motes.rotation.y = elapsed * 0.016 + p * 0.42;
      motes.position.y = Math.sin(elapsed * 0.42) * 0.14 + p * 1.1;

      renderer.render(scene, camera);
    }

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);

      disposables.forEach((g) => g.dispose());
      textures.forEach((t) => t.dispose());
      treeMat.dispose();
      overhangRightMat.dispose();
      overhangLeftMat.dispose();
      petalMat.dispose();
      moteMat.dispose();
      moonMat.dispose();
      lanternMat.dispose();
      dawnMistMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef, breezeRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
