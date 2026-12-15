"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface SculptureStage3DProps {
  /** Continuous scroll progress in [0, 3] across the 4 chapters */
  progressRef: React.MutableRefObject<number>;
}

interface CameraKeyframe {
  pos: [number, number, number];
  lookAt: [number, number, number];
  amp: number;
  freq: number;
  torusTiltX: number;
  torusTiltZ: number;
  sculptureScale: number;
  auraHex: number;
}

const KEYFRAMES: CameraKeyframe[] = [
  // 0: Overview — Majestic right-framed sculpture giving generous room for single-line signature
  {
    pos: [0.35, 0.16, 6.45],
    lookAt: [-1.42, 0.0, 0],
    amp: 0.2,
    freq: 0.86,
    torusTiltX: 0.68,
    torusTiltZ: -0.36,
    sculptureScale: 1.0,
    auraHex: 0x3b699e,
  },
  // 1: Projects — Orbital sweep placing glowing liquid sculpture cleanly on the left
  {
    pos: [-2.35, 0.32, 5.45],
    lookAt: [1.15, 0.0, 0],
    amp: 0.25,
    freq: 1.12,
    torusTiltX: 1.18,
    torusTiltZ: 0.38,
    sculptureScale: 1.04,
    auraHex: 0x2c6e8f,
  },
  // 2: Writing — Elevated poetic diagonal vista on the right, calm silk ripples
  {
    pos: [2.05, 1.38, 5.65],
    lookAt: [-1.08, -0.05, 0],
    amp: 0.16,
    freq: 0.74,
    torusTiltX: 0.42,
    torusTiltZ: -0.72,
    sculptureScale: 0.96,
    auraHex: 0x5c488f,
  },
  // 3: About — Sculpture crowns upper-center above the centered About panel
  {
    pos: [0.0, 0.48, 6.55],
    lookAt: [0.0, -0.82, 0],
    amp: 0.19,
    freq: 0.88,
    torusTiltX: 0.92,
    torusTiltZ: 0.06,
    sculptureScale: 0.94,
    auraHex: 0x455c88,
  },
];

// Silky, sweeping liquid-mercury 3D Simplex Noise with exact analytical normals
const SILKY_LIQUID_GLSL = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
uniform float uPulse;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

vec3 displaceLiquid(vec3 p) {
  float t = uTime;
  // Wide, voluptuous liquid-mercury swells (zero prickly high-frequency spikes)
  float n1 = snoise(p * uFreq + vec3(t * 0.21, t * 0.15, -t * 0.17));
  float n2 = snoise(p * (uFreq * 1.62) - vec3(t * 0.16, -t * 0.19, t * 0.14)) * 0.34;
  float silk = sin(p.y * 1.85 + p.x * 1.15 + t * 0.52) * 0.15;
  float d = (n1 + n2 + silk) * (uAmp + uPulse * 0.065);
  return p + normalize(p) * d;
}
`;

/** Photographic gallery HDR studio environment with rich midnight-sapphire base */
function createStudioEnvironment(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x070a14);

  // Overhead wide alabaster-platinum softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 7),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(4.3, 4.5, 5.1),
      side: THREE.DoubleSide,
    })
  );
  topBox.position.set(0, 7.6, 1.8);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Left luminous glacier-sapphire architectural strip
  const leftRim = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 14),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.7, 3.2, 5.6),
      side: THREE.DoubleSide,
    })
  );
  leftRim.position.set(-8.6, 1.0, 2.4);
  leftRim.rotation.y = Math.PI / 2.2;
  envScene.add(leftRim);

  // Right twilight rose-pearl fill ribbon
  const rightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 12),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(3.6, 2.35, 4.9),
      side: THREE.DoubleSide,
    })
  );
  rightPanel.position.set(8.6, 0.9, 1.8);
  rightPanel.rotation.y = -Math.PI / 2.15;
  envScene.add(rightPanel);

  // Rear champagne-silver contour halo
  const backRing = new THREE.Mesh(
    new THREE.TorusGeometry(6.4, 0.28, 16, 80),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.6, 2.4, 3.2),
    })
  );
  backRing.position.set(0, 1.2, -8.2);
  envScene.add(backRing);

  // Deep azure-platinum floor bounce (prevents harsh dead-black undersides)
  const bottomBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.7, 0.95, 1.55),
      side: THREE.DoubleSide,
    })
  );
  bottomBounce.position.set(0, -7.2, 1.2);
  bottomBounce.rotation.x = -Math.PI / 2;
  envScene.add(bottomBounce);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });

  return envRT;
}

function createRadialGlowTexture(innerAlpha = 1, midStop = 0.35) {
  const size = 128;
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
    grad.addColorStop(0, `rgba(255,255,255,${innerAlpha})`);
    grad.addColorStop(midStop, `rgba(215,232,255,${innerAlpha * 0.42})`);
    grad.addColorStop(1, "rgba(215,232,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

function lerpNum(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

const tempColor0 = new THREE.Color();
const tempColor1 = new THREE.Color();

function sampleKeyframes(progress: number, outAuraColor: THREE.Color) {
  const clamped = Math.max(0, Math.min(KEYFRAMES.length - 1, progress));
  const i0 = Math.floor(clamped);
  const i1 = Math.min(KEYFRAMES.length - 1, i0 + 1);
  const rawT = clamped - i0;
  const t = rawT * rawT * (3 - 2 * rawT);

  const k0 = KEYFRAMES[i0];
  const k1 = KEYFRAMES[i1];

  tempColor0.setHex(k0.auraHex);
  tempColor1.setHex(k1.auraHex);
  outAuraColor.copy(tempColor0).lerp(tempColor1, t);

  return {
    pos: [
      lerpNum(k0.pos[0], k1.pos[0], t),
      lerpNum(k0.pos[1], k1.pos[1], t),
      lerpNum(k0.pos[2], k1.pos[2], t),
    ] as [number, number, number],
    lookAt: [
      lerpNum(k0.lookAt[0], k1.lookAt[0], t),
      lerpNum(k0.lookAt[1], k1.lookAt[1], t),
      lerpNum(k0.lookAt[2], k1.lookAt[2], t),
    ] as [number, number, number],
    amp: lerpNum(k0.amp, k1.amp, t),
    freq: lerpNum(k0.freq, k1.freq, t),
    torusTiltX: lerpNum(k0.torusTiltX, k1.torusTiltX, t),
    torusTiltZ: lerpNum(k0.torusTiltZ, k1.torusTiltZ, t),
    sculptureScale: lerpNum(k0.sculptureScale, k1.sculptureScale, t),
  };
}

export function SculptureStage3D({ progressRef }: SculptureStage3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05060a, 0.044);

    const camera = new THREE.PerspectiveCamera(
      39,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    );
    camera.position.set(0.55, 0.16, 6.2);

    const envRT = createStudioEnvironment(renderer);
    scene.environment = envRT.texture;

    // Gallery Rim & Accent Lighting
    const keyLight = new THREE.DirectionalLight(0xeef5ff, 1.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const sapphireRim = new THREE.PointLight(0x7eb6ff, 11, 20, 2);
    sapphireRim.position.set(-4.6, 2.2, 2.8);
    scene.add(sapphireRim);

    const violetRim = new THREE.PointLight(0xc7a3ff, 8, 18, 2);
    violetRim.position.set(4.8, -1.4, 2.6);
    scene.add(violetRim);

    // Master Sculpture Assembly
    const assembly = new THREE.Group();
    scene.add(assembly);

    // 0. Volumetric Studio Cyclorama Backlight Halo (follows sculpture subtly)
    const auraTexture = createRadialGlowTexture(0.95, 0.42);
    const auraMaterial = new THREE.SpriteMaterial({
      map: auraTexture,
      color: new THREE.Color(0x3b699e),
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const auraSprite = new THREE.Sprite(auraMaterial);
    auraSprite.scale.set(9.2, 9.2, 1);
    auraSprite.position.set(0, 0, -2.6);
    scene.add(auraSprite);

    // 1. Silky Molten Liquid-Metal Sculpture Core
    const liquidUniforms = {
      uTime: { value: 0 },
      uAmp: { value: 0.2 },
      uFreq: { value: 0.86 },
      uPulse: { value: 0 },
    };

    const coreGeometry = new THREE.IcosahedronGeometry(1.36, 76);
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xe4eaf4),
      metalness: 0.98,
      roughness: 0.055,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      iridescence: 0.62,
      iridescenceIOR: 1.4,
      iridescenceThicknessRange: [140, 480],
      envMapIntensity: 1.9,
    });

    coreMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = liquidUniforms.uTime;
      shader.uniforms.uAmp = liquidUniforms.uAmp;
      shader.uniforms.uFreq = liquidUniforms.uFreq;
      shader.uniforms.uPulse = liquidUniforms.uPulse;

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>\n${SILKY_LIQUID_GLSL}`
        )
        .replace(
          "#include <beginnormal_vertex>",
          /* glsl */ `
          vec3 displacedPos = displaceLiquid(position);
          vec3 nDir = normalize(position);
          vec3 refVec = abs(nDir.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 tangent1 = normalize(cross(refVec, nDir));
          vec3 tangent2 = normalize(cross(nDir, tangent1));
          float eps = 0.014;
          vec3 p1 = displaceLiquid(position + tangent1 * eps);
          vec3 p2 = displaceLiquid(position + tangent2 * eps);
          vec3 objectNormal = normalize(cross(p1 - displacedPos, p2 - displacedPos));
          if (dot(objectNormal, nDir) < 0.0) objectNormal = -objectNormal;
          `
        )
        .replace(
          "#include <begin_vertex>",
          /* glsl */ `
          vec3 transformed = displacedPos;
          `
        );
    };

    const liquidMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    assembly.add(liquidMesh);

    // 2. Sleek Refractive Optical Crystal Glass Torus
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xf6f9ff),
      metalness: 0.0,
      roughness: 0.03,
      transmission: 0.97,
      thickness: 1.45,
      ior: 1.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      iridescence: 0.92,
      iridescenceIOR: 1.48,
      iridescenceThicknessRange: [150, 560],
      attenuationColor: new THREE.Color(0xbcd6fa),
      attenuationDistance: 3.6,
      specularIntensity: 1.0,
      envMapIntensity: 2.15,
    });

    const glassTorusGeo = new THREE.TorusGeometry(2.14, 0.14, 44, 150);
    const glassTorus = new THREE.Mesh(glassTorusGeo, glassMaterial);
    glassTorus.rotation.set(0.68, 0.25, -0.36);
    assembly.add(glassTorus);

    // 3. Precision Machined Platinum Orbital Rings (Outer & Inner Horology Rails)
    const chromeRingMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xf0f5fc),
      metalness: 1.0,
      roughness: 0.045,
      clearcoat: 1.0,
      envMapIntensity: 2.1,
    });

    const outerRailGeo = new THREE.TorusGeometry(2.58, 0.013, 20, 170);
    const outerRail = new THREE.Mesh(outerRailGeo, chromeRingMat);
    outerRail.rotation.set(-0.52, 0.36, 0.58);
    assembly.add(outerRail);

    const innerRailGeo = new THREE.TorusGeometry(1.86, 0.008, 16, 140);
    const innerRail = new THREE.Mesh(innerRailGeo, chromeRingMat);
    innerRail.rotation.set(1.15, -0.45, 0.2);
    assembly.add(innerRail);

    // 4. Refined Proportioned Orbiting Chrome & Crystal Micro-Satellites
    const satelliteSpecs = [
      { radius: 0.105, orbit: 2.58, angle: 0.4, speed: 0.22, rail: outerRail },
      { radius: 0.078, orbit: 2.58, angle: 3.55, speed: 0.22, rail: outerRail },
      { radius: 0.088, orbit: 1.86, angle: 1.8, speed: -0.28, rail: innerRail },
    ];

    const satGeoList: THREE.BufferGeometry[] = [];
    const satellites = satelliteSpecs.map((spec) => {
      const geo = new THREE.SphereGeometry(spec.radius, 32, 32);
      satGeoList.push(geo);
      const mesh = new THREE.Mesh(geo, chromeRingMat);
      spec.rail.add(mesh);
      return { mesh, spec };
    });

    // 5. Suspended Volumetric Bokeh Micro-Particles
    const particleCount = 320;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const r = 3.4 + Math.random() * 9.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.68;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 1.5;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    const particleTexture = createRadialGlowTexture(1, 0.32);
    const particleMat = new THREE.PointsMaterial({
      size: 0.068,
      map: particleTexture,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(0xdcebff),
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 6. Subtle Studio Floor Horizon Rings
    const floorGroup = new THREE.Group();
    floorGroup.position.y = -3.3;
    scene.add(floorGroup);

    const floorGeos: THREE.BufferGeometry[] = [];
    const floorMat = new THREE.MeshBasicMaterial({
      color: 0xaec6eb,
      transparent: true,
      opacity: 0.065,
      side: THREE.DoubleSide,
    });

    for (const r of [2.5, 4.4, 6.4]) {
      const ringGeo = new THREE.RingGeometry(r, r + 0.011, 128);
      ringGeo.rotateX(-Math.PI / 2);
      floorGeos.push(ringGeo);
      floorGroup.add(new THREE.Mesh(ringGeo, floorMat));
    }

    // Pointer Inertia & Elastic Drag-to-Orbit
    const pointer = { nx: 0, ny: 0, sx: 0, sy: 0 };
    const drag = {
      active: false,
      lastX: 0,
      lastY: 0,
      targetYaw: 0,
      targetPitch: 0,
      yaw: 0,
      pitch: 0,
      pulse: 0,
    };

    function onPointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("a, button, input, [data-hud-interactive]")) return;
      drag.active = true;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      drag.pulse = 0.85;
    }

    function onPointerMove(event: PointerEvent) {
      pointer.nx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.ny = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;

      if (drag.active) {
        const dx = event.clientX - drag.lastX;
        const dy = event.clientY - drag.lastY;
        drag.lastX = event.clientX;
        drag.lastY = event.clientY;
        drag.targetYaw += dx * 0.008;
        drag.targetPitch = Math.max(
          -0.85,
          Math.min(0.85, drag.targetPitch + dy * 0.0065)
        );
        drag.pulse = Math.min(1.2, drag.pulse + 0.06);
      }
    }

    function onPointerUp() {
      drag.active = false;
    }

    function onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    }

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("resize", onResize);

    let smoothProgress = progressRef.current;
    const currentLookAt = new THREE.Vector3(-1.42, 0, 0);
    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const targetAuraColor = new THREE.Color(0x3b699e);
    const clock = new THREE.Clock();
    let rafId = 0;

    function animate() {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = prefersReducedMotion ? 2.1 : clock.elapsedTime;

      smoothProgress += (progressRef.current - smoothProgress) * 0.072;
      const kf = sampleKeyframes(smoothProgress, targetAuraColor);

      pointer.sx += (pointer.nx - pointer.sx) * 0.045;
      pointer.sy += (pointer.ny - pointer.sy) * 0.045;

      if (!drag.active) {
        drag.targetYaw *= 0.965;
        drag.targetPitch *= 0.965;
      }
      drag.yaw += (drag.targetYaw - drag.yaw) * 0.09;
      drag.pitch += (drag.targetPitch - drag.pitch) * 0.09;
      drag.pulse *= 0.94;

      const isCompact = window.innerWidth < 1024;
      const xBias = isCompact ? 0 : 1;
      const zBoost = isCompact ? 1.75 : 0;

      desiredPos.set(
        kf.pos[0] * xBias + pointer.sx * 0.36,
        kf.pos[1] - pointer.sy * 0.24 + (isCompact ? 0.28 : 0),
        kf.pos[2] + zBoost
      );
      desiredLook.set(
        kf.lookAt[0] * xBias,
        isCompact ? -0.92 : kf.lookAt[1],
        kf.lookAt[2]
      );

      camera.position.lerp(desiredPos, 0.085);
      currentLookAt.lerp(desiredLook, 0.085);
      camera.lookAt(currentLookAt);

      // Update GLSL liquid chrome uniforms
      liquidUniforms.uTime.value = elapsed;
      liquidUniforms.uAmp.value += (kf.amp - liquidUniforms.uAmp.value) * 0.06;
      liquidUniforms.uFreq.value +=
        (kf.freq - liquidUniforms.uFreq.value) * 0.06;
      liquidUniforms.uPulse.value = drag.pulse;

      // Update studio cyclorama backlight hue smoothly across scroll chapters
      auraMaterial.color.lerp(targetAuraColor, 0.05);
      auraSprite.position.x = -currentLookAt.x * 0.25;
      auraSprite.position.y = Math.sin(elapsed * 0.45) * 0.16;

      // Smooth breathing sculpture & drag rotation
      const s =
        assembly.scale.x + (kf.sculptureScale - assembly.scale.x) * 0.06;
      assembly.scale.setScalar(s);
      assembly.position.y = Math.sin(elapsed * 0.62) * 0.08;
      assembly.rotation.y =
        elapsed * 0.13 + smoothProgress * 0.55 + drag.yaw + pointer.sx * 0.12;
      assembly.rotation.x = drag.pitch + pointer.sy * 0.07;

      // Glass torus & precision orbital rails
      glassTorus.rotation.x += (kf.torusTiltX - glassTorus.rotation.x) * 0.045;
      glassTorus.rotation.z += (kf.torusTiltZ - glassTorus.rotation.z) * 0.045;
      glassTorus.rotation.y = elapsed * 0.22;

      outerRail.rotation.z = -elapsed * 0.15 + 0.58;
      outerRail.rotation.x = -0.52 + Math.sin(elapsed * 0.35) * 0.1;

      innerRail.rotation.y = elapsed * 0.24 - 0.45;
      innerRail.rotation.x = 1.15 + Math.cos(elapsed * 0.32) * 0.08;

      // Position delicate orbital satellites smoothly along their rails
      for (const sat of satellites) {
        const angle = sat.spec.angle + elapsed * sat.spec.speed;
        sat.mesh.position.set(
          Math.cos(angle) * sat.spec.orbit,
          Math.sin(angle) * sat.spec.orbit,
          0
        );
      }

      particles.rotation.y = elapsed * 0.022 + pointer.sx * 0.045;
      particles.rotation.x = -pointer.sy * 0.025;

      sapphireRim.position.x = -4.6 + Math.sin(elapsed * 0.38) * 1.1;
      violetRim.position.y = -1.4 + Math.cos(elapsed * 0.34) * 0.9;

      void dt;
      renderer.render(scene, camera);
    }

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);

      coreGeometry.dispose();
      coreMaterial.dispose();
      glassTorusGeo.dispose();
      glassMaterial.dispose();
      outerRailGeo.dispose();
      innerRailGeo.dispose();
      chromeRingMat.dispose();
      satGeoList.forEach((g) => g.dispose());
      particleGeo.dispose();
      particleMat.dispose();
      particleTexture.dispose();
      auraMaterial.dispose();
      auraTexture.dispose();
      floorGeos.forEach((g) => g.dispose());
      floorMat.dispose();
      envRT.dispose();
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
      className="fixed inset-0 z-0 h-full w-full cursor-grab active:cursor-grabbing"
    />
  );
}
