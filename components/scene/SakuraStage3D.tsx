"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { SakuraAtmosphere } from "@/lib/i18n";

interface SakuraStage3DProps {
  /** Continuous full-page scroll progress in [0, 1] */
  progressRef: React.MutableRefObject<number>;
  atmosphere: SakuraAtmosphere;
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

function createSoftGlowTexture(innerAlpha = 0.88, midStop = 0.34) {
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
    grad.addColorStop(0, `rgba(255,248,251,${innerAlpha})`);
    grad.addColorStop(midStop, "rgba(246,196,216,0.34)");
    grad.addColorStop(0.7, "rgba(216,144,176,0.08)");
    grad.addColorStop(1, "rgba(216,144,176,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Subtly cupped 3D quad for real macro photographic sakura petals */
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
// CUSTOM GLSL SHADER 1: PHOTOREALISTIC ANCIENT CHERRY TREE METAMORPHOSIS
// - Seamlessly blossoms pixel-aligned Early-Spring -> Monumental Full-Bloom
//   via an organic fractal radial bloom wave radiating from the trunk heart!
// - Living multi-frequency vertex wind sway + scroll-velocity gust ripple
// - Authentic Dual Atmosphere Cinema Grading (Kyoto Night Light-Up <-> Spring Dawn)
// ============================================================================
const TREE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uWindGust;
  uniform float uSignedGust;

  varying vec2 vUv;
  varying float vWindWeight;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Trunk base stays 100% anchored into ground; canopy & outer boughs sway organically!
    float heightMask = smoothstep(0.14, 0.72, uv.y);
    float radialOut = length(uv - vec2(0.36, 0.25));
    float swayMask = clamp(heightMask * (0.45 + radialOut * 0.85), 0.0, 1.0);
    vWindWeight = swayMask;

    float wave1 = sin(uTime * 1.15 + pos.x * 0.75 + pos.y * 0.48);
    float wave2 = cos(uTime * 1.95 + pos.x * 1.35 - pos.y * 0.85);
    float breezeAmp = 0.055 + uWindGust * 0.16;

    // Subtle horizontal sway + delicate Z depth breathing (gives genuine 3D sculptural feel!)
    pos.x += (wave1 * breezeAmp + wave2 * breezeAmp * 0.35 + uSignedGust * 0.14) * swayMask;
    pos.y += (wave2 * breezeAmp * 0.36) * swayMask;
    pos.z += (wave1 * 0.09 + sin(uv.x * 3.14159) * 0.32 * sin(uv.y * 3.14159)) * swayMask;

    // Subtle organic volumetric swell as canopy bursts into full bloom on scroll
    float bloomSwell = smoothstep(0.05, 0.85, uProgress) * 0.022 * swayMask;
    pos.xy += (uv - vec2(0.38, 0.32)) * bloomSwell * 3.2;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const TREE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uEarlyMap;
  uniform sampler2D uFullMap;
  uniform float uProgress;
  uniform float uTime;
  uniform float uWindGust;
  uniform float uDawnMix;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vWindWeight;

  // Compact procedural value noise for organic branch-by-branch bloom wave (never a geometric circle!)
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
    // Micro petal-flutter UV ripple driven by live wind + scroll gusts
    float rustle = sin(uTime * 2.4 + vUv.x * 26.0 + vUv.y * 19.0) * (0.0007 + uWindGust * 0.0022) * vWindWeight;
    vec2 sampleUv = clamp(vUv + vec2(rustle, rustle * 0.6), 0.001, 0.999);

    vec4 earlyTex = texture2D(uEarlyMap, sampleUv);
    vec4 fullTex = texture2D(uFullMap, sampleUv);

    // Organic fractal bloom frontier sweeping from trunk heart outward across the entire crown!
    vec2 heart = vec2(0.38, 0.34);
    float distHeart = length((vUv - heart) * vec2(1.02, 1.12));
    float organicNoise = fbm(vUv * 8.5) * 0.28 + fbm(vUv * 22.0) * 0.09;
    float bloomField = distHeart + organicNoise - 0.14;

    // Scroll 0% -> 76% sweeps the entire ancient tree from poetic 三分咲 (35% bloom) into Monumental 满开 (100% bloom)!
    float waveFront = mix(0.26, 1.24, smoothstep(0.0, 0.78, uProgress));
    float bloomMix = smoothstep(bloomField - 0.2, bloomField + 0.14, waveFront);

    // At 0%: poetic waking cherry blossoms kiss the heart & inner boughs while outer branches wait to burst open!
    float wakingCore = smoothstep(0.58, 0.12, bloomField) * 0.52;
    float finalBloom = clamp(max(bloomMix, wakingCore), 0.0, 1.0);

    // Luminous pearl-blush sparkle right along the active blossoming frontier!
    float frontierBand = smoothstep(0.0, 0.45, bloomMix) * (1.0 - smoothstep(0.55, 1.0, bloomMix));
    float activeBloom = frontierBand * smoothstep(0.02, 0.14, uProgress) * (1.0 - smoothstep(0.78, 0.96, uProgress));

    // Clean edge-dilated RGBA blending (zero black mipmap darkening!)
    float outAlpha = max(mix(earlyTex.a, fullTex.a, finalBloom), earlyTex.a * 0.92);
    if (outAlpha < 0.02) discard;

    // Weight color blend toward whichever plate has real pixel coverage at this coordinate
    float fullWeight = clamp(finalBloom * smoothstep(0.04, 0.32, fullTex.a), 0.0, 1.0);
    vec3 col = mix(earlyTex.rgb, fullTex.rgb, fullWeight);

    // Separate petals (brighter & pinkish) from dark gnarled cherry bark for targeted lighting
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    float petalMask = smoothstep(0.3, 0.64, luma);

    // === DAWN (晨樱) GRADING: Luminous ethereal snow-blush & soft sakura spring daylight ===
    vec3 dawnCol = col;
    // Lift delicate sakura warmth slightly so blossoms glow softly against warm ivory (#f6f2ee)
    dawnCol = mix(dawnCol, dawnCol * vec3(1.06, 0.96, 1.0) + vec3(0.05, 0.025, 0.035), petalMask * 0.8);
    // Radiant sunlit bloom surge as you scroll into full spring glory
    dawnCol += vec3(0.09, 0.045, 0.062) * petalMask * (0.28 + uProgress * 0.72);
    // Keep bark warm weathered umber-grey (never flat black!)
    dawnCol = mix(dawnCol * vec3(1.06, 1.02, 1.02), dawnCol, petalMask);

    // === NIGHT (夜樱) GRADING: Iconic Kyoto Illuminated Night Sakura ===
    float upDist = length((vUv - vec2(0.36, 0.08)) * vec2(1.1, 0.92));
    float lanternFalloff = exp(-upDist * (1.35 - uProgress * 0.36));
    float moonRim = smoothstep(0.28, 0.9, vUv.y) * petalMask;

    vec3 nightBase = col * vec3(0.84, 0.72, 0.84);
    // Warm Kyoto cherry lantern uplight illuminating trunk bark & underside of blossom clouds
    vec3 lanternLight = col * vec3(1.26, 0.88, 1.0) * lanternFalloff * (0.68 + uProgress * 0.44);
    // Cool silver-pink moonlight kissing the upper blooming crown
    vec3 moonLight = col * vec3(0.56, 0.48, 0.6) * moonRim * (0.52 + uProgress * 0.46);
    vec3 nightCol = nightBase + lanternLight + moonLight;

    vec3 graded = mix(nightCol, dawnCol, uDawnMix);

    // Subtle luminous pearl-pink shimmer along the live blooming frontier
    graded += mix(vec3(0.28, 0.16, 0.22), vec3(0.16, 0.09, 0.12), uDawnMix) * activeBloom * petalMask;

    gl_FragColor = vec4(graded, outAlpha * uOpacity);
  }
`;

// ============================================================================
// CUSTOM GLSL SHADER 2: FOREGROUND OVERHANGING PHOTOGRAPHIC CHERRY BOUGHS
// Sweeps gracefully down across the top/edges of screen as you scroll!
// ============================================================================
const OVERHANG_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uWindGust;
  uniform float uSignedGust;
  uniform float uPhase;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Branches enter from TOP edge (uv.y = 1.0 stays anchored); hanging blossoms sway below!
    float hangWeight = smoothstep(0.95, 0.15, uv.y);
    float wave = sin(uTime * 1.45 + pos.x * 0.9 + uPhase);
    float amp = 0.075 + uWindGust * 0.24;

    pos.x += (wave * amp + uSignedGust * 0.18) * hangWeight;
    pos.y += cos(uTime * 1.2 + pos.x * 0.7 + uPhase) * amp * 0.35 * hangWeight;
    pos.z += wave * 0.08 * hangWeight;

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
    float petalMask = smoothstep(0.36, 0.68, luma);

    // Dawn sunlit warmth vs Kyoto Night luminous glow
    vec3 dawnCol = mix(col * vec3(0.94, 0.9, 0.92), col * vec3(1.04, 0.97, 1.0), petalMask);
    vec3 nightCol = col * vec3(0.88, 0.74, 0.86) + col * vec3(0.32, 0.2, 0.28) * petalMask * (0.55 + uProgress * 0.45);

    vec3 graded = mix(nightCol, dawnCol, uDawnMix);
    // Softly feather top 4% edge so no crisp cutoff line ever touches the header shield
    float topFeather = smoothstep(1.0, 0.95, vUv.y);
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

export function SakuraStage3D({ progressRef, atmosphere }: SakuraStage3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const atmosphereRef = useRef<SakuraAtmosphere>(atmosphere);

  useEffect(() => {
    atmosphereRef.current = atmosphere;
  }, [atmosphere]);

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
      initCompact ? 0.08 : 0.15,
      initCompact ? 10.2 : 10.0
    );

    const disposables: THREE.BufferGeometry[] = [];
    const textures: THREE.Texture[] = [];
    const rand = createSeededRandom(20260430);

    // =========================================================================
    // LAYER 0: CELESTIAL MOON / SPRING DAWN LIGHT HALO & AMBIENT RADIANCE
    // =========================================================================
    const haloTexture = createSoftGlowTexture(0.86, 0.34);
    const moonTexture = createSoftGlowTexture(0.56, 0.42);
    textures.push(haloTexture, moonTexture);

    const moonMat = new THREE.SpriteMaterial({
      map: moonTexture,
      color: new THREE.Color(0xf8dce8),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const moonSprite = new THREE.Sprite(moonMat);
    moonSprite.scale.set(6.5, 6.5, 1);
    moonSprite.position.set(-2.4, 1.35, -5.2);
    scene.add(moonSprite);

    const canopyAuraMat = new THREE.SpriteMaterial({
      map: haloTexture,
      color: new THREE.Color(0xd284a6),
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const canopyAura = new THREE.Sprite(canopyAuraMat);
    canopyAura.scale.set(11.2, 9.2, 1);
    canopyAura.position.set(-2.0, 0.55, -4.4);
    scene.add(canopyAura);

    // =========================================================================
    // LOAD HIGH-RES TRANSPARENT PHOTOGRAPHIC CHERRY PLATES (/sakura/*.webp)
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
    // LAYER 1: PHOTOREALISTIC ANCIENT CHERRY TREE (4:3, Early -> Full Bloom!)
    // =========================================================================
    const treeGeo = new THREE.PlaneGeometry(8.8, 6.6, 36, 28);
    disposables.push(treeGeo);

    const treeUniforms = {
      uEarlyMap: { value: earlyTex },
      uFullMap: { value: fullTex },
      uProgress: { value: clamp01(progressRef.current) },
      uTime: { value: 0 },
      uWindGust: { value: 0 },
      uSignedGust: { value: 0 },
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
      initCompact ? 0.42 : -3.02,
      initCompact ? -0.52 : -0.56,
      0
    );
    const initTreeScale = initCompact
      ? Math.max(0.88, Math.min(1.04, initAspect * 2.05))
      : Math.max(0.84, Math.min(0.96, initAspect * 0.59));
    treeMesh.scale.setScalar(initTreeScale);
    scene.add(treeMesh);

    // =========================================================================
    // LAYER 2: FOREGROUND OVERHANGING PHOTOGRAPHIC CHERRY BOUGHS (16:9, 1.6x Parallax!)
    // Completely offscreen at 0% Hero -> sweeps dramatically across upper screen on scroll!
    // =========================================================================
    const overhangGeo = new THREE.PlaneGeometry(7.2, 4.05, 24, 16);
    disposables.push(overhangGeo);

    const overhangRightUniforms = {
      uMap: { value: overhangTex },
      uTime: { value: 0 },
      uWindGust: { value: 0 },
      uSignedGust: { value: 0 },
      uPhase: { value: 0.4 },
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
    overhangRight.position.set(2.2, 4.4, 2.0);
    scene.add(overhangRight);

    // Mirrored upper-left counter-bough sweeping down softly in late mid-scroll
    const overhangLeftUniforms = {
      uMap: { value: overhangTex },
      uTime: { value: 0 },
      uWindGust: { value: 0 },
      uSignedGust: { value: 0 },
      uPhase: { value: 2.3 },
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
    overhangLeft.scale.set(-0.88, 0.88, 1);
    overhangLeft.position.set(-2.4, 4.8, 1.5);
    scene.add(overhangLeft);

    // =========================================================================
    // LAYER 3: 185 REAL PHOTOGRAPHIC 3D TUMBLING SAKURA PETALS (petal.webp!)
    // =========================================================================
    const PETAL_COUNT = 185;
    const petalGeo = createCuppedPetalGeometry(0.22);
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

    const initSpanX = initCompact ? 3.0 : 7.8;
    const petals: DriftingPetalState[] = Array.from(
      { length: PETAL_COUNT },
      (_, idx) => {
        const isFront = idx % 3 === 0;
        return {
          x: -initSpanX + rand() * initSpanX * 2,
          y: -4.2 + rand() * 9.8,
          z: isFront ? 1.1 + rand() * 2.0 : -2.6 + rand() * 3.4,
          vx: 0.28 + rand() * 0.42,
          vy: -(0.22 + rand() * 0.34),
          rx: rand() * Math.PI * 2,
          ry: rand() * Math.PI * 2,
          rz: rand() * Math.PI * 2,
          vrx: (rand() - 0.5) * 1.45,
          vry: (rand() - 0.5) * 1.65,
          vrz: (rand() - 0.5) * 1.15,
          scale: (isFront ? 0.72 : 0.56) + (idx % 6) * 0.085,
          phase: rand() * Math.PI * 2,
        };
      }
    );

    // Soft glowing light motes rising as the cherry tree blooms
    const moteCount = 130;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = -8.0 + rand() * 16.0;
      motePositions[i * 3 + 1] = -4.2 + rand() * 9.6;
      motePositions[i * 3 + 2] = -3.6 + rand() * 5.2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
    disposables.push(moteGeo);

    const moteMat = new THREE.PointsMaterial({
      size: 0.075,
      map: haloTexture,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(0xffeaf2),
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
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, w < 768 ? 1.75 : 2)
      );
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const nightMoon = new THREE.Color(0xf8dce8);
    const dawnMoon = new THREE.Color(0xf7cadb);
    const nightAura = new THREE.Color(0xd284a6);
    const dawnAura = new THREE.Color(0xeeaec6);
    const nightPetalTint = new THREE.Color(0xf6dae6);
    const dawnPetalTint = new THREE.Color(0xffedf4);
    const nightMote = new THREE.Color(0xffeaf2);
    const dawnMote = new THREE.Color(0xd87f9f);

    let smoothP = clamp01(progressRef.current);
    let windGust = 0;
    let signedGust = 0;
    let dawnBlend = atmosphereRef.current === "dawn" ? 1 : 0;

    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const currentLook = new THREE.Vector3(0, initCompact ? -0.15 : 0.08, 0);
    const clock = new THREE.Clock();
    let rafId = 0;

    function animate() {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = prefersReducedMotion ? 1.5 : clock.elapsedTime;

      const targetDawn = atmosphereRef.current === "dawn" ? 1 : 0;
      dawnBlend += (targetDawn - dawnBlend) * 0.09;
      const isDawn = targetDawn === 1;

      // Smoothly fade in once both core tree plates finish loading
      if (loadedPlates >= 2) {
        stageFade = Math.min(1, stageFade + dt * 3.2);
      } else {
        stageFade = Math.min(0.65, stageFade + dt * 0.8);
      }

      // Crisp scroll tracking + immediate scroll-velocity wind impulse!
      const targetP = clamp01(progressRef.current);
      const deltaP = targetP - smoothP;
      smoothP += deltaP * 0.115;
      const p = smoothP;

      const rawGust = Math.min(2.2, Math.abs(deltaP) * 28);
      windGust += (rawGust - windGust) * (rawGust > windGust ? 0.25 : 0.065);
      const targetSigned = Math.max(-1.8, Math.min(1.8, deltaP * 24));
      signedGust += (targetSigned - signedGust) * 0.13;

      pointer.sx += (pointer.nx - pointer.sx) * 0.045;
      pointer.sy += (pointer.ny - pointer.sy) * 0.045;

      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      const aspect = w / h;
      const isCompact = w < 768;

      const pBloom = smoothstep(0.0, 0.72, p);
      const pDeep = smoothstep(0.32, 1.0, p);

      // =======================================================================
      // 1. DRAMATIC ANCIENT CHERRY TREE DOLLY + BLOOM METAMORPHOSIS (0% -> 100%)
      //    0%: Poised Early-Spring ancient cherry tree on left (Desktop) / upper screen (Mobile)
      //    0% -> 100%: Tree blooms alive (Early -> Full), scales boldly closer,
      //                and pans gracefully upward as you travel INTO the canopy!
      // =======================================================================
      const baseScale = isCompact
        ? Math.max(0.88, Math.min(1.04, aspect * 2.05))
        : Math.max(0.84, Math.min(0.96, aspect * 0.59));

      const targetTreeScale = baseScale * lerp(1.0, isCompact ? 1.54 : 1.46, pBloom);
      const targetTreeX = isCompact
        ? lerp(0.42, -0.32, pBloom) + lerp(0, 0.52, pDeep)
        : lerp(-3.02, -0.35, pBloom) + lerp(0, 0.35, pDeep);
      const targetTreeY = isCompact
        ? lerp(-0.52, -1.62, pBloom) + lerp(0, -0.52, pDeep)
        : lerp(-0.56, -1.35, pBloom) + lerp(0, -0.4, pDeep);

      treeMesh.position.x += (targetTreeX - treeMesh.position.x) * 0.1;
      treeMesh.position.y += (targetTreeY - treeMesh.position.y) * 0.1;
      treeMesh.scale.setScalar(
        treeMesh.scale.x + (targetTreeScale - treeMesh.scale.x) * 0.1
      );
      treeMesh.rotation.y = pointer.sx * 0.035 + signedGust * 0.025;
      treeMesh.rotation.x = -pointer.sy * 0.02;

      treeUniforms.uProgress.value = p;
      treeUniforms.uTime.value = elapsed;
      treeUniforms.uWindGust.value = windGust;
      treeUniforms.uSignedGust.value = signedGust;
      treeUniforms.uDawnMix.value = dawnBlend;
      treeUniforms.uOpacity.value = stageFade;

      // =======================================================================
      // 2. FOREGROUND OVERHANGING CHERRY BOUGHS SWEEP IN ON SCROLL (1.65x Parallax!)
      //    0%: Completely hidden above screen (Hero stays 100% spotless!)
      //    6% -> 60%: Photographic close-up cherry branches sweep boldly across top & edges!
      // =======================================================================
      const overRightEnter = smoothstep(0.05, 0.44, p);
      const overLeftEnter = smoothstep(0.16, 0.62, p);

      const orScale = isCompact ? 0.72 : 1.04;
      overhangRight.scale.setScalar(orScale * lerp(0.94, 1.12, p));
      overhangRight.position.set(
        isCompact
          ? lerp(2.4, 0.32, overRightEnter) + pointer.sx * 0.28
          : lerp(5.2, 1.95, overRightEnter) + pointer.sx * 0.32,
        isCompact
          ? lerp(4.4, 1.52, overRightEnter) - pointer.sy * 0.18
          : lerp(4.6, 1.42, overRightEnter) - pointer.sy * 0.2,
        2.0
      );
      overhangRightUniforms.uTime.value = elapsed;
      overhangRightUniforms.uWindGust.value = windGust;
      overhangRightUniforms.uSignedGust.value = signedGust;
      overhangRightUniforms.uDawnMix.value = dawnBlend;
      overhangRightUniforms.uProgress.value = p;
      overhangRightUniforms.uOpacity.value =
        overRightEnter * stageFade * (isCompact ? 0.96 : 0.95);

      const olScale = isCompact ? 0.62 : 0.9;
      overhangLeft.scale.set(-olScale * lerp(0.94, 1.1, p), olScale * lerp(0.94, 1.1, p), 1);
      overhangLeft.position.set(
        isCompact
          ? lerp(-2.6, -0.55, overLeftEnter) + pointer.sx * 0.22
          : lerp(-5.4, -2.65, overLeftEnter) + pointer.sx * 0.26,
        isCompact
          ? lerp(4.6, 1.78, overLeftEnter) - pointer.sy * 0.14
          : lerp(4.8, 1.65, overLeftEnter) - pointer.sy * 0.16,
        1.5
      );
      overhangLeftUniforms.uTime.value = elapsed;
      overhangLeftUniforms.uWindGust.value = windGust;
      overhangLeftUniforms.uSignedGust.value = signedGust;
      overhangLeftUniforms.uDawnMix.value = dawnBlend;
      overhangLeftUniforms.uProgress.value = p;
      overhangLeftUniforms.uOpacity.value = overLeftEnter * stageFade * 0.9;

      // =======================================================================
      // 3. CINEMATIC 3D CAMERA PARALLAX DOLLY
      // =======================================================================
      const camX = isCompact
        ? lerp(0, 0.42, pBloom) + lerp(0, -0.75, pDeep)
        : lerp(0.1, 0.65, pBloom) + lerp(0, -0.95, pDeep);
      const camY = isCompact
        ? lerp(0.08, 0.58, pBloom) + lerp(0, 0.28, pDeep)
        : lerp(0.15, 0.52, pBloom) + lerp(0, 0.22, pDeep);
      const camZ = isCompact
        ? lerp(10.2, 7.8, pBloom) + lerp(0, -0.5, pDeep)
        : lerp(10.0, 8.2, pBloom) + lerp(0, -0.45, pDeep);

      desiredPos.set(camX + pointer.sx * 0.22, camY - pointer.sy * 0.14, camZ);
      desiredLook.set(
        isCompact ? lerp(0, 0.12, pBloom) : lerp(0.05, 0.15, pBloom),
        isCompact ? lerp(-0.15, 0.35, pBloom) : lerp(0.08, 0.38, pBloom),
        0
      );
      camera.position.lerp(desiredPos, 0.1);
      currentLook.lerp(desiredLook, 0.1);
      camera.lookAt(currentLook);

      // Rising Moon / Spring Glow Atmosphere
      moonMat.color.lerp(isDawn ? dawnMoon : nightMoon, 0.09);
      moonMat.opacity +=
        ((isDawn ? lerp(0.28, 0.48, p) : lerp(0.38, 0.68, p)) -
          moonMat.opacity) *
        0.09;
      const moonS = lerp(6.4, 9.8, p);
      moonSprite.scale.set(moonS, moonS, 1);
      moonSprite.position.set(
        lerp(-2.4, 0.6, p) + pointer.sx * 0.18,
        lerp(1.35, 2.55, p) - pointer.sy * 0.1,
        -5.2
      );

      canopyAuraMat.color.lerp(isDawn ? dawnAura : nightAura, 0.09);
      canopyAuraMat.opacity +=
        ((isDawn ? lerp(0.22, 0.44, p) : lerp(0.22, 0.48, p)) -
          canopyAuraMat.opacity) *
        0.09;
      canopyAura.position.set(lerp(-2.0, 0.2, p), lerp(0.55, 1.55, p), -4.4);
      const auraS = lerp(10.5, 16.5, p);
      canopyAura.scale.set(auraS, auraS * 0.84, 1);

      // =======================================================================
      // 4. 185 PHOTOGRAPHIC 3D TUMBLING SAKURA PETALS + RISING LIGHT MOTES
      // =======================================================================
      petalMat.color.lerp(isDawn ? dawnPetalTint : nightPetalTint, 0.09);
      moteMat.color.lerp(isDawn ? dawnMote : nightMote, 0.09);
      moteMat.opacity +=
        ((isDawn ? lerp(0.22, 0.44, p) : lerp(0.3, 0.68, p)) -
          moteMat.opacity) *
        0.09;

      const driftIntensity = clamp01(
        lerp(0.14, 1.0, smoothstep(0.03, 0.82, p)) + windGust * 0.36
      );
      const windStep = prefersReducedMotion
        ? 0
        : dt * (0.58 + driftIntensity * 1.05 + windGust * 2.6);
      const spanX = isCompact ? 3.1 : 8.0;
      const scaleBoost = isCompact ? 1.04 : 1.0;

      for (let i = 0; i < PETAL_COUNT; i += 1) {
        const pt = petals[i];
        pt.x +=
          (pt.vx * (0.64 + driftIntensity * 0.85) +
            Math.sin(elapsed * 1.1 + pt.phase) * 0.24 +
            signedGust * 1.35) *
          windStep;
        pt.y +=
          (pt.vy * (0.64 + driftIntensity * 0.55) +
            Math.cos(elapsed * 0.88 + pt.phase) * 0.14 -
            signedGust * 0.5) *
          windStep;
        pt.rx += (pt.vrx + signedGust * 1.35) * windStep * 0.88;
        pt.ry += (pt.vry + signedGust * 1.55) * windStep * 0.92;
        pt.rz += pt.vrz * windStep * 0.78;

        if (pt.x > spanX || pt.x < -spanX - 1.2 || pt.y < -4.2 || pt.y > 6.2) {
          pt.x = -spanX + Math.random() * (spanX * 1.85);
          pt.y = 3.8 + Math.random() * 2.0;
          pt.z =
            i % 3 === 0 ? 1.1 + Math.random() * 2.0 : -2.6 + Math.random() * 3.4;
        }

        const threshold = i / PETAL_COUNT;
        const reveal = smoothstep(
          threshold * 0.86,
          threshold * 0.86 + 0.14,
          driftIntensity
        );
        dummy.position.set(pt.x, pt.y, pt.z);
        dummy.rotation.set(pt.rx, pt.ry, pt.rz);
        dummy.scale.setScalar(pt.scale * scaleBoost * reveal);
        dummy.updateMatrix();
        petalMesh.setMatrixAt(i, dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;

      motes.rotation.y = elapsed * 0.018 + p * 0.48;
      motes.position.y = Math.sin(elapsed * 0.44) * 0.15 + p * 1.25;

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
      canopyAuraMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
