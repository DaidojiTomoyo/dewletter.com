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

function cubicBezier(p0: number, p1: number, p2: number, p3: number, t: number) {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3
  );
}

/** Deterministic PRNG for art-directed, repeatable Japanese Somei Yoshino tree silhouette */
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Procedural Realistic Cherry Tree Bark Texture (Prunus × yedoensis):
 * - Deep charcoal-umber bark with fine vertical grain AND authentic pale-bronze horizontal lenticels
 * - Produces both color diffuse map and height bump map
 */
function createCherryBarkTextures() {
  const w = 512;
  const h = 512;
  const rand = createSeededRandom(987654);

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    // Rich dark cherry-wood base
    ctx.fillStyle = "#2b2024";
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = "#686868";
    bCtx.fillRect(0, 0, w, h);

    // Subtle vertical bark fissures
    for (let i = 0; i < 240; i += 1) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 40 + rand() * 140;
      const thick = 1 + rand() * 2.8;
      const dark = rand() > 0.45;

      ctx.fillStyle = dark
        ? `rgba(18, 12, 16, ${0.22 + rand() * 0.25})`
        : `rgba(74, 56, 62, ${0.14 + rand() * 0.16})`;
      ctx.fillRect(x, y, thick, len);

      bCtx.fillStyle = dark
        ? `rgba(30, 30, 30, ${0.35 + rand() * 0.3})`
        : `rgba(165, 165, 165, ${0.2 + rand() * 0.2})`;
      bCtx.fillRect(x, y, thick, len);
    }

    // Iconic horizontal cherry-bark lenticels (横纹皮孔) — crisp enough to catch warm uplight
    for (let i = 0; i < 340; i += 1) {
      const x = rand() * w;
      const y = rand() * h;
      const lw = 18 + rand() * 62;
      const lh = 1.8 + rand() * 3.2;

      ctx.fillStyle = `rgba(154, 122, 126, ${0.34 + rand() * 0.34})`;
      ctx.beginPath();
      ctx.ellipse(x, y, lw * 0.5, lh * 0.5, (rand() - 0.5) * 0.06, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(14, 9, 13, ${0.36 + rand() * 0.24})`;
      ctx.fillRect(x - lw * 0.45, y + lh * 0.45, lw * 0.9, 1.3);

      bCtx.fillStyle = `rgba(232, 232, 232, ${0.42 + rand() * 0.36})`;
      bCtx.beginPath();
      bCtx.ellipse(x, y, lw * 0.5, lh * 0.58, 0, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2, 6);
  colorMap.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 6);

  return { colorMap, bumpMap };
}

/** Single heart-notched sculpted Somei Yoshino petal geometry */
function createSakuraPetalGeometry(
  length = 1.0,
  maxWidth = 0.82,
  uSegs = 6,
  vSegs = 8
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Authentic Somei Yoshino blush: delicate shell-pink throat -> luminous snow-ivory outer petal
  const baseColor = new THREE.Color("#d97c9c");
  const midColor = new THREE.Color("#f8d7e3");
  const tipColor = new THREE.Color("#fffafb");
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= vSegs; iv += 1) {
    const v = iv / vSegs;
    const halfW = cubicBezier(0.035, 0.28, 0.62, 0.36, v) * maxWidth;

    for (let iu = 0; iu <= uSegs; iu += 1) {
      const u = (iu / uSegs) * 2 - 1;
      const absU = Math.abs(u);

      const outerRound =
        0.21 * Math.pow(Math.max(0, (absU - 0.34) / 0.66), 1.85);
      const centerNotch = 0.095 * Math.exp(-Math.pow(u / 0.16, 2));
      const tipProfile = 1 - (outerRound + centerNotch) * Math.pow(v, 1.35);

      const x = u * halfW;
      const y = v * length * tipProfile;

      const cup = (1 - u * u) * -0.18 * Math.sin(v * Math.PI);
      const arch =
        Math.sin(v * Math.PI * 0.85) * 0.16 - Math.pow(v, 2.7) * 0.1;
      const z = cup + arch;

      positions.push(x, y, z);
      uvs.push((u + 1) * 0.5, v);

      const colorT = Math.min(1, Math.pow(v, 0.72) + absU * 0.16);
      if (colorT < 0.38) {
        tmpColor.copy(baseColor).lerp(midColor, colorT / 0.38);
      } else {
        tmpColor.copy(midColor).lerp(tipColor, (colorT - 0.38) / 0.62);
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const rowStride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv += 1) {
    for (let iu = 0; iu < uSegs; iu += 1) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = (iv + 1) * rowStride + iu;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Airy Petite 5-Petal Somei Yoshino Blossom Geometry (132 tris/flower)
 * Designed for 1,850+ volumetric cloud-canopy blossoms in a single instanced draw call!
 */
function createPetiteSakuraBlossomGeometry(): THREE.BufferGeometry {
  const petalBase = createSakuraPetalGeometry(0.42, 0.34, 3, 4);
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const tmpVec = new THREE.Vector3();
  const tmpNorm = new THREE.Vector3();
  const mat4 = new THREE.Matrix4();
  const normalMat = new THREE.Matrix3();
  const q = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const scaleVec = new THREE.Vector3(1, 1, 1);
  const posVec = new THREE.Vector3();

  let vertexOffset = 0;

  function appendGeo(
    source: THREE.BufferGeometry,
    matrix: THREE.Matrix4,
    tint?: THREE.Color
  ) {
    const srcPos = source.attributes.position;
    const srcNorm = source.attributes.normal;
    const srcCol = source.attributes.color;
    const srcIdx = source.index;
    normalMat.getNormalMatrix(matrix);

    for (let i = 0; i < srcPos.count; i += 1) {
      tmpVec.fromBufferAttribute(srcPos, i).applyMatrix4(matrix);
      positions.push(tmpVec.x, tmpVec.y, tmpVec.z);

      tmpNorm.fromBufferAttribute(srcNorm, i).applyMatrix3(normalMat).normalize();
      normals.push(tmpNorm.x, tmpNorm.y, tmpNorm.z);

      if (srcCol) {
        colors.push(
          srcCol.getX(i) * (tint ? tint.r : 1),
          srcCol.getY(i) * (tint ? tint.g : 1),
          srcCol.getZ(i) * (tint ? tint.b : 1)
        );
      } else {
        colors.push(tint ? tint.r : 1, tint ? tint.g : 1, tint ? tint.b : 1);
      }
    }

    if (srcIdx) {
      for (let i = 0; i < srcIdx.count; i += 1) {
        indices.push(srcIdx.getX(i) + vertexOffset);
      }
    } else {
      for (let i = 0; i < srcPos.count; i += 1) {
        indices.push(i + vertexOffset);
      }
    }
    vertexOffset += srcPos.count;
  }

  // 5 airy single-layer Somei Yoshino petals (authentic open star-cup form!)
  for (let i = 0; i < 5; i += 1) {
    const angle = (i * Math.PI * 2) / 5;
    euler.set(0.36, 0, angle, "ZYX");
    q.setFromEuler(euler);
    posVec.set(
      Math.cos(angle + Math.PI / 2) * 0.025,
      Math.sin(angle + Math.PI / 2) * 0.025,
      0
    );
    scaleVec.set(1, 1, 1);
    mat4.compose(posVec, q, scaleVec);
    appendGeo(petalBase, mat4);
  }

  // Delicate crimson-rose heart & warm cream pollen dot
  const calyxGeo = new THREE.SphereGeometry(0.068, 6, 5);
  q.identity();
  posVec.set(0, 0, 0.032);
  scaleVec.set(1, 1, 0.65);
  mat4.compose(posVec, q, scaleVec);
  appendGeo(calyxGeo, mat4, new THREE.Color("#b44468"));

  const pollenGeo = new THREE.SphereGeometry(0.042, 5, 4);
  posVec.set(0, 0, 0.065);
  scaleVec.set(1, 1, 0.7);
  mat4.compose(posVec, q, scaleVec);
  appendGeo(pollenGeo, mat4, new THREE.Color("#f6dc9e"));

  petalBase.dispose();
  calyxGeo.dispose();
  pollenGeo.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  merged.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  merged.setIndex(indices);
  return merged;
}

/** Delicate closed crimson-pink cherry bud (blooms BEFORE the white-blush flowers open!) */
function createCherryBudGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.078, 6, 6);
  geo.scale(0.74, 1.45, 0.74);
  const pos = geo.attributes.position;
  const colors: number[] = [];
  const baseC = new THREE.Color("#562f3b");
  const tipC = new THREE.Color("#e889aa");
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i += 1) {
    const t = clamp01((pos.getY(i) + 0.11) / 0.22);
    tmp.copy(baseC).lerp(tipC, Math.pow(t, 0.7));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geo;
}

/**
 * Real-time Parametric Growing 3D Organic Branch (Parallel-Transport Bishop Frames)
 * - Supports root-buttress flare on trunk + subtle organic gnarl & bark UV mapping
 */
interface GrowingBranch {
  curve: THREE.CatmullRomCurve3;
  mesh: THREE.Mesh;
  geometry: THREE.BufferGeometry;
  startP: number;
  endP: number;
  initialGrowth: number;
  update: (p: number) => number;
}

function createGrowingBranch(
  controlPoints: THREE.Vector3[],
  material: THREE.Material,
  opts: {
    tubularSegments: number;
    radialSegments: number;
    baseRadius: number;
    tipRadius: number;
    startP: number;
    endP: number;
    initialGrowth?: number;
    rootFlare?: boolean;
    castShadow?: boolean;
  }
): GrowingBranch {
  const curve = new THREE.CatmullRomCurve3(controlPoints);
  const { tubularSegments, radialSegments, baseRadius, tipRadius } = opts;
  const rootFlare = opts.rootFlare ?? false;
  const tableLen = 84;

  const pts: THREE.Vector3[] = [];
  const tans: THREE.Vector3[] = [];
  const norms: THREE.Vector3[] = [];
  const binorms: THREE.Vector3[] = [];

  for (let k = 0; k < tableLen; k += 1) {
    const u = k / (tableLen - 1);
    pts.push(curve.getPointAt(u));
    tans.push(curve.getTangentAt(u).normalize());
  }

  const t0 = tans[0];
  const refVec =
    Math.abs(t0.z) < 0.9
      ? new THREE.Vector3(0, 0, 1)
      : new THREE.Vector3(1, 0, 0);
  const b0 = new THREE.Vector3().crossVectors(t0, refVec).normalize();
  const n0 = new THREE.Vector3().crossVectors(b0, t0).normalize();
  norms.push(n0);
  binorms.push(b0);

  const rotAxis = new THREE.Vector3();
  const rotQuat = new THREE.Quaternion();
  for (let k = 1; k < tableLen; k += 1) {
    const prevT = tans[k - 1];
    const currT = tans[k];
    const nextN = norms[k - 1].clone();

    rotAxis.crossVectors(prevT, currT);
    if (rotAxis.lengthSq() > 1e-10) {
      rotAxis.normalize();
      const angle = Math.acos(Math.max(-1, Math.min(1, prevT.dot(currT))));
      rotQuat.setFromAxisAngle(rotAxis, angle);
      nextN.applyQuaternion(rotQuat);
    }
    nextN.addScaledVector(currT, -nextN.dot(currT)).normalize();
    const nextB = new THREE.Vector3().crossVectors(currT, nextN).normalize();
    norms.push(nextN);
    binorms.push(nextB);
  }

  const vertCount = (tubularSegments + 1) * (radialSegments + 1);
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  const ringStride = radialSegments + 1;
  for (let i = 0; i <= tubularSegments; i += 1) {
    const v = i / tubularSegments;
    for (let j = 0; j <= radialSegments; j += 1) {
      const idx = i * ringStride + j;
      uvs[idx * 2] = j / radialSegments;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let i = 0; i < tubularSegments; i += 1) {
    for (let j = 0; j < radialSegments; j += 1) {
      const a = i * ringStride + j;
      const b = a + 1;
      const c = (i + 1) * ringStride + j;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const normAttr = new THREE.BufferAttribute(normals, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  normAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", posAttr);
  geometry.setAttribute("normal", normAttr);
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = opts.castShadow ?? true;
  mesh.frustumCulled = false;

  const cosTable = new Float32Array(radialSegments + 1);
  const sinTable = new Float32Array(radialSegments + 1);
  for (let j = 0; j <= radialSegments; j += 1) {
    const theta = (j / radialSegments) * Math.PI * 2;
    cosTable[j] = Math.cos(theta);
    sinTable[j] = Math.sin(theta);
  }

  const tmpPos = new THREE.Vector3();
  const tmpN = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const tmpT = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  let lastGrowth = -1;
  const initialGrowth = opts.initialGrowth ?? 0;

  function update(p: number): number {
    const raw = smoothstep(opts.startP, opts.endP, p);
    const growth = clamp01(lerp(initialGrowth, 1.0, raw));
    if (Math.abs(growth - lastGrowth) < 0.0005) return growth;
    lastGrowth = growth;

    if (growth <= 0.004) {
      mesh.visible = false;
      return growth;
    }
    mesh.visible = true;

    const maturity = 0.62 + 0.38 * growth;

    for (let i = 0; i <= tubularSegments; i += 1) {
      const frac = i / tubularSegments;
      const u = frac * growth;

      const scaled = u * (tableLen - 1);
      const k0 = Math.min(tableLen - 2, Math.floor(scaled));
      const alpha = scaled - k0;

      tmpPos.lerpVectors(pts[k0], pts[k0 + 1], alpha);
      tmpN.lerpVectors(norms[k0], norms[k0 + 1], alpha).normalize();
      tmpB.lerpVectors(binorms[k0], binorms[k0 + 1], alpha).normalize();
      tmpT.lerpVectors(tans[k0], tans[k0 + 1], alpha).normalize();

      // Natural organic taper + asymmetrical rooted buttress flare near ground line
      let radius = lerp(baseRadius * maturity, tipRadius, Math.pow(frac, 0.72));
      if (rootFlare && u < 0.36) {
        const flareT = 1 - u / 0.36;
        radius *= 1 + flareT * flareT * 0.34;
      }
      // Subtle organic wood gnarl & bark irregularity
      radius *= 1 + Math.sin(u * 24.0) * 0.042 + Math.cos(u * 10.0) * 0.028;

      const tipBlend = frac > 0.94 ? (frac - 0.94) / 0.06 : 0;
      if (tipBlend > 0) {
        radius *= Math.cos(tipBlend * (Math.PI / 2));
      }

      const ringOffset = i * ringStride;
      for (let j = 0; j <= radialSegments; j += 1) {
        const c = cosTable[j];
        const s = sinTable[j];
        const theta = (j / radialSegments) * Math.PI * 2;
        // Organic 3-lobe root buttresses & subtle vertical bark flutes
        const buttress = rootFlare
          ? (u < 0.4
              ? 1 +
                (0.16 * Math.cos(theta * 3 + 0.5) +
                  0.08 * Math.sin(theta * 5 - 0.4)) *
                  Math.pow(1 - u / 0.4, 1.3)
              : 1) *
            (1 + 0.032 * Math.sin(theta * 4 + u * 8.5))
          : 1;
        tmpDir
          .set(
            c * tmpN.x + s * tmpB.x,
            c * tmpN.y + s * tmpB.y,
            c * tmpN.z + s * tmpB.z
          )
          .normalize();

        const rFinal = radius * buttress;
        const vIdx = (ringOffset + j) * 3;
        positions[vIdx] = tmpPos.x + tmpDir.x * rFinal;
        positions[vIdx + 1] = tmpPos.y + tmpDir.y * rFinal;
        positions[vIdx + 2] = tmpPos.z + tmpDir.z * rFinal;

        if (tipBlend > 0) {
          tmpDir.lerp(tmpT, tipBlend * 0.85).normalize();
        }
        normals[vIdx] = tmpDir.x;
        normals[vIdx + 1] = tmpDir.y;
        normals[vIdx + 2] = tmpDir.z;
      }
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
    return growth;
  }

  return {
    curve,
    mesh,
    geometry,
    startP: opts.startP,
    endP: opts.endP,
    initialGrowth,
    update,
  };
}

function createSakuraStudioEnv(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x161220);

  const overhead = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 14),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.85, 1.72, 1.82),
      side: THREE.DoubleSide,
    })
  );
  overhead.position.set(0, 9, 2);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  const leftSoft = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 14),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.75, 1.32, 1.54),
      side: THREE.DoubleSide,
    })
  );
  leftSoft.position.set(-10, 2, 3);
  leftSoft.rotation.y = Math.PI / 2.2;
  envScene.add(leftSoft);

  const rightSoft = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 14),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.15, 1.32, 1.92),
      side: THREE.DoubleSide,
    })
  );
  rightSoft.position.set(10, 1.5, 2);
  rightSoft.rotation.y = -Math.PI / 2.2;
  envScene.add(rightSoft);

  const envRT = pmrem.fromScene(envScene, 0.06);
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
    grad.addColorStop(midStop, "rgba(246,196,216,0.32)");
    grad.addColorStop(0.7, "rgba(216,144,176,0.08)");
    grad.addColorStop(1, "rgba(216,144,176,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

interface BlossomNode {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  targetScale: number;
  startP: number;
  fullP: number;
  initialStage: number;
  phase: number;
  /** 0 = shadowed underside/core of cloud puff, 1 = sunlit snow-blush crown rim */
  lightFactor: number;
}

interface BudNode {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  targetScale: number;
  appearP: number;
  openP: number;
  initialStage: number;
}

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0x0b0d15, 0.028);
    scene.fog = fog;

    const initCompact = window.innerWidth < 768;
    const initAspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const camera = new THREE.PerspectiveCamera(
      40,
      initAspect,
      0.1,
      65
    );
    camera.position.set(
      initCompact ? 0 : 0.12,
      initCompact ? 0.15 : 0.18,
      initCompact ? 11.4 : 9.8
    );

    const envRT = createSakuraStudioEnv(renderer);
    scene.environment = envRT.texture;

    // Cinematic Kyoto Night-Sakura / Spring Morning Lighting
    const hemiLight = new THREE.HemisphereLight(0xfff0f5, 0x191526, 0.62);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7fa, 1.38);
    keyLight.position.set(-4.2, 7.5, 5.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -8.5;
    keyLight.shadow.camera.right = 8.5;
    keyLight.shadow.camera.top = 8.5;
    keyLight.shadow.camera.bottom = -8.5;
    keyLight.shadow.bias = -0.0008;
    keyLight.shadow.normalBias = 0.03;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    // Warm upward night-sakura illumination from trunk base (iconic Kyoto light-up!)
    const uplight = new THREE.PointLight(0xf6bfd4, 12.5, 20, 1.55);
    uplight.position.set(-2.2, -2.1, 2.5);
    scene.add(uplight);

    // Cool moonlight rim behind upper canopy
    const rimLight = new THREE.PointLight(0xd9dcf8, 11.0, 24, 1.5);
    rimLight.position.set(-5.2, 4.4, -4.2);
    scene.add(rimLight);

    const disposables: THREE.BufferGeometry[] = [];
    const rand = createSeededRandom(20260412);

    // Celestial Moon / Dawn Sun Halo behind the wide cherry canopy
    const haloTexture = createSoftGlowTexture(0.85, 0.34);
    const moonTexture = createSoftGlowTexture(0.54, 0.42);

    const moonMat = new THREE.SpriteMaterial({
      map: moonTexture,
      color: new THREE.Color(0xf6d8e4),
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const moonSprite = new THREE.Sprite(moonMat);
    moonSprite.scale.set(6.2, 6.2, 1);
    moonSprite.position.set(-2.5, 1.15, -5.4);
    scene.add(moonSprite);

    const canopyAuraMat = new THREE.SpriteMaterial({
      map: haloTexture,
      color: new THREE.Color(0xc97d9f),
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const canopyAura = new THREE.Sprite(canopyAuraMat);
    canopyAura.scale.set(10.5, 8.6, 1);
    canopyAura.position.set(-2.1, 0.55, -4.4);
    scene.add(canopyAura);

    // =========================================================================
    // MASTER REALISTIC SOMEI YOSHINO CHERRY TREE ROOT
    // =========================================================================
    const treeRoot = new THREE.Group();
    treeRoot.position.set(
      initCompact ? -0.15 : -2.35,
      initCompact ? -0.35 : -0.58,
      0
    );
    const initTreeScale = initCompact
      ? Math.max(0.46, Math.min(0.62, initAspect * 1.15))
      : Math.max(0.66, Math.min(0.82, initAspect * 0.52));
    treeRoot.scale.setScalar(initTreeScale);
    scene.add(treeRoot);

    // Procedural Real Cherry Bark (with horizontal lenticels + vertical grain!)
    const { colorMap: barkColorMap, bumpMap: barkBumpMap } =
      createCherryBarkTextures();

    const barkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xffffff),
      map: barkColorMap,
      bumpMap: barkBumpMap,
      bumpScale: 0.032,
      roughness: 0.86,
      metalness: 0.03,
    });

    // Petite 5-petal Somei Yoshino Blossom Material (uses per-instance volumetric dome color!)
    const blossomMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xffffff),
      vertexColors: true,
      roughness: 0.42,
      metalness: 0.0,
      sheen: 0.82,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color(0xffe0ec),
      envMapIntensity: 0.52,
      emissive: new THREE.Color(0xe69ab6),
      emissiveIntensity: 0.07,
      side: THREE.DoubleSide,
    });

    const budMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xffffff),
      vertexColors: true,
      roughness: 0.5,
      metalness: 0.0,
    });

    // =========================================================================
    // 1. FOUR-TIER REALISTIC UMBRELLA CHERRY TREE SKELETON
    //    Tier 0: Flared Gnarled Trunk
    //    Tier 1: 6 Wide-Spreading Umbrella Primary Boughs
    //    Tier 2: 18 Graceful Arching Secondary Limbs
    //    Tier 3: 42 Fine Calligraphic Dark Twigs (gently weeping outer tips)
    // =========================================================================
    const branches: GrowingBranch[] = [];

    // Tier 0: Sculpted Gnarled Ancient Cherry Trunk deeply rooted past bottom edge at all scroll depths
    const trunk = createGrowingBranch(
      [
        new THREE.Vector3(-0.24, -5.25, -0.3),
        new THREE.Vector3(-0.44, -3.78, -0.26),
        new THREE.Vector3(-0.74, -2.35, -0.18),
        new THREE.Vector3(-0.34, -1.12, -0.12),
        new THREE.Vector3(-0.14, -0.22, -0.09),
        new THREE.Vector3(-0.22, 0.42, -0.12),
      ],
      barkMat,
      {
        tubularSegments: 56,
        radialSegments: 16,
        baseRadius: 0.28,
        tipRadius: 0.12,
        startP: 0.0,
        endP: 0.25,
        initialGrowth: 1.0,
        rootFlare: true,
      }
    );
    branches.push(trunk);

    // Tier 1: 6 Wide-Spreading Organic Umbrella Primary Boughs
    // Every bough starts rising smoothly along trunk shoulder before arcing wide with weeping tips.
    // Right overhang (Bough 1) arches HIGH ABOVE Hero title so Daidoji Tomoyo stays 100% crisp!
    const boughSpecs: Array<{
      u: number;
      pts: Array<[number, number, number]>;
      baseR: number;
      tipR: number;
      dur: number;
      initG: number;
    }> = [
      // Bough 0: Grand Lower-Left Sweeping Umbrella Arm (gently weeping tip)
      {
        u: 0.72,
        pts: [
          [-0.58, 0.55, 0.16],
          [-1.78, 0.94, 0.26],
          [-3.18, 0.86, 0.16],
          [-4.35, 0.32, -0.04],
        ],
        baseR: 0.125,
        tipR: 0.022,
        dur: 0.45,
        initG: 0.92,
      },
      // Bough 1: Poetic High-Arching Overhang Bough with subtle organic S-wave (frames ABOVE Hero!)
      {
        u: 0.87,
        pts: [
          [0.48, 0.88, 0.08],
          [1.48, 1.56, 0.14],
          [2.78, 2.08, -0.04],
          [4.22, 1.92, -0.22],
        ],
        baseR: 0.125,
        tipR: 0.02,
        dur: 0.56,
        initG: 0.74,
      },
      // Bough 2: Wide Upper-Left Crown Arch
      {
        u: 0.85,
        pts: [
          [-0.48, 0.84, -0.04],
          [-1.56, 1.62, -0.14],
          [-2.86, 1.96, -0.26],
          [-3.88, 1.66, -0.38],
        ],
        baseR: 0.115,
        tipR: 0.02,
        dur: 0.5,
        initG: 0.92,
      },
      // Bough 3: Graceful Center-Left Crown Dome (leaves clean margin under top nav!)
      {
        u: 0.97,
        pts: [
          [-0.2, 0.82, -0.06],
          [-0.52, 1.54, -0.14],
          [-0.04, 2.04, -0.22],
          [0.88, 2.14, -0.32],
        ],
        baseR: 0.105,
        tipR: 0.018,
        dur: 0.52,
        initG: 0.9,
      },
      // Bough 4: Deep Mid-Back Left Bough (adds 3D layered shadow depth)
      {
        u: 0.81,
        pts: [
          [-0.55, 0.76, -0.74],
          [-1.65, 1.44, -1.48],
          [-2.75, 1.64, -1.96],
        ],
        baseR: 0.095,
        tipR: 0.018,
        dur: 0.52,
        initG: 0.9,
      },
      // Bough 5: Lower-Middle Forward-Right Balancing Arm (tucked cleanly left of Hero text!)
      {
        u: 0.75,
        pts: [
          [0.46, 0.44, 0.28],
          [1.14, 0.62, 0.42],
          [1.82, 0.36, 0.44],
        ],
        baseR: 0.092,
        tipR: 0.018,
        dur: 0.48,
        initG: 0.9,
      },
    ];

    const primaryBoughs: GrowingBranch[] = [];
    for (const spec of boughSpecs) {
      const origin = trunk.curve.getPointAt(spec.u);
      const bough = createGrowingBranch(
        [
          origin.clone(),
          ...spec.pts.map((o) =>
            origin.clone().add(new THREE.Vector3(o[0], o[1], o[2]))
          ),
        ],
        barkMat,
        {
          tubularSegments: 28,
          radialSegments: 9,
          baseRadius: spec.baseR,
          tipRadius: spec.tipR,
          startP: 0.0,
          endP: spec.dur,
          initialGrowth: spec.initG,
        }
      );
      primaryBoughs.push(bough);
      branches.push(bough);
    }

    // Tier 2: 18 Arching Secondary Limbs (strictly anchored inside each parent's 0% reach or gated on scroll)
    const limbSpecs: Array<{
      boughIdx: number;
      u: number;
      c1: [number, number, number];
      c2: [number, number, number];
      tip: [number, number, number];
      baseR: number;
      initG?: number;
      startP?: number;
    }> = [
      // Bough 0 (Grand Lower-Left Umbrella)
      { boughIdx: 0, u: 0.34, c1: [-0.32, 0.44, 0.16], c2: [-0.72, 0.78, 0.24], tip: [-1.18, 0.86, 0.26], baseR: 0.048 },
      { boughIdx: 0, u: 0.56, c1: [-0.4, 0.08, 0.24], c2: [-0.88, -0.12, 0.38], tip: [-1.36, -0.46, 0.44], baseR: 0.038 },
      { boughIdx: 0, u: 0.78, c1: [-0.38, 0.34, 0.04], c2: [-0.84, 0.56, -0.04], tip: [-1.26, 0.48, -0.14], baseR: 0.032 },
      // Bough 1 (High Overhang Above Hero — never drops behind Daidoji Tomoyo at 0%!)
      { boughIdx: 1, u: 0.28, c1: [0.16, 0.48, 0.14], c2: [0.42, 0.92, 0.2], tip: [0.76, 1.08, 0.18], baseR: 0.046 },
      { boughIdx: 1, u: 0.5, c1: [0.42, 0.34, 0.12], c2: [0.88, 0.56, 0.12], tip: [1.34, 0.58, 0.08], baseR: 0.038, initG: 0.78 },
      { boughIdx: 1, u: 0.68, c1: [0.44, 0.16, 0.14], c2: [0.92, 0.18, 0.18], tip: [1.38, 0.04, 0.18], baseR: 0.032, initG: 0.35, startP: 0.05 },
      { boughIdx: 1, u: 0.86, c1: [0.44, 0.02, 0.14], c2: [0.92, -0.18, 0.2], tip: [1.38, -0.48, 0.24], baseR: 0.026, initG: 0.0, startP: 0.18 },
      // Bough 2 (Wide Upper-Left Crown)
      { boughIdx: 2, u: 0.3, c1: [-0.36, 0.36, 0.18], c2: [-0.8, 0.68, 0.28], tip: [-1.26, 0.76, 0.32], baseR: 0.044 },
      { boughIdx: 2, u: 0.52, c1: [0.06, 0.42, 0.12], c2: [0.24, 0.82, 0.16], tip: [0.56, 0.98, 0.14], baseR: 0.038 },
      { boughIdx: 2, u: 0.74, c1: [-0.44, 0.22, -0.08], c2: [-0.92, 0.2, -0.18], tip: [-1.36, -0.06, -0.26], baseR: 0.032 },
      { boughIdx: 2, u: 0.86, c1: [-0.26, 0.32, -0.12], c2: [-0.58, 0.54, -0.22], tip: [-0.92, 0.56, -0.32], baseR: 0.026 },
      // Bough 3 (Graceful Center-Left Crown Dome — wide & horizontal, stays cleanly below top nav!)
      { boughIdx: 3, u: 0.34, c1: [-0.42, 0.32, 0.1], c2: [-0.92, 0.54, 0.16], tip: [-1.42, 0.58, 0.18], baseR: 0.04 },
      { boughIdx: 3, u: 0.58, c1: [0.44, 0.26, 0.1], c2: [0.96, 0.44, 0.14], tip: [1.46, 0.42, 0.12], baseR: 0.036 },
      { boughIdx: 3, u: 0.8, c1: [-0.28, 0.24, -0.1], c2: [-0.62, 0.42, -0.18], tip: [-0.96, 0.46, -0.26], baseR: 0.028 },
      // Bough 4 (Deep Back Left)
      { boughIdx: 4, u: 0.44, c1: [-0.48, 0.32, -0.22], c2: [-1.02, 0.58, -0.44], tip: [-1.52, 0.62, -0.62], baseR: 0.034 },
      { boughIdx: 4, u: 0.76, c1: [0.32, 0.34, -0.24], c2: [0.72, 0.58, -0.48], tip: [1.12, 0.62, -0.66], baseR: 0.028 },
      // Bough 5 (Lower-Middle Balancing Arm — stays cleanly left of Hero text!)
      { boughIdx: 5, u: 0.45, c1: [0.16, 0.36, 0.2], c2: [0.38, 0.66, 0.3], tip: [0.64, 0.72, 0.34], baseR: 0.034 },
      { boughIdx: 5, u: 0.76, c1: [0.24, -0.06, 0.22], c2: [0.54, -0.24, 0.34], tip: [0.82, -0.48, 0.38], baseR: 0.028 },
    ];

    const secondaryLimbs: GrowingBranch[] = [];
    for (const spec of limbSpecs) {
      const parent = primaryBoughs[spec.boughIdx];
      const origin = parent.curve.getPointAt(spec.u);
      const limbInitG = spec.initG ?? 0.8;
      const limbStartP = spec.startP ?? 0.0;
      const limb = createGrowingBranch(
        [
          origin.clone(),
          origin.clone().add(new THREE.Vector3(...spec.c1)),
          origin.clone().add(new THREE.Vector3(...spec.c2)),
          origin.clone().add(new THREE.Vector3(...spec.tip)),
        ],
        barkMat,
        {
          tubularSegments: 18,
          radialSegments: 6,
          baseRadius: spec.baseR,
          tipRadius: 0.009,
          startP: limbStartP,
          endP: Math.min(0.82, limbStartP + 0.58),
          initialGrowth: limbInitG,
        }
      );
      secondaryLimbs.push(limb);
      branches.push(limb);
    }

    // Tier 3: 36 Fine Calligraphic Dark Twigs (respecting parent initialGrowth so ZERO twigs ever float!)
    const fineTwigs: GrowingBranch[] = [];
    for (let li = 0; li < secondaryLimbs.length; li += 1) {
      const parent = secondaryLimbs[li];
      const forkUs = [0.4, 0.72];
      for (let fi = 0; fi < forkUs.length; fi += 1) {
        const u = forkUs[fi];
        const origin = parent.curve.getPointAt(u);
        const tangent = parent.curve.getTangentAt(u);
        const sideSign = (li + fi) % 2 === 0 ? 1 : -1;

        const dir = new THREE.Vector3(
          tangent.x * 0.55 + sideSign * (0.42 + rand() * 0.28),
          tangent.y * 0.42 + 0.16 + (rand() - 0.32) * 0.3,
          tangent.z * 0.5 + (rand() - 0.5) * 0.52
        ).normalize();
        const len = 0.66 + rand() * 0.42;
        const mid = origin
          .clone()
          .addScaledVector(dir, len * 0.55)
          .add(new THREE.Vector3(0, 0.12, 0));
        const tip = origin
          .clone()
          .addScaledVector(dir, len)
          .add(new THREE.Vector3(0, -0.14 - rand() * 0.14, 0));

        const parentGrownAtFork = parent.initialGrowth > u + 0.04;
        const twigInitG = parentGrownAtFork ? 0.66 : 0.0;
        const twigStartP = parentGrownAtFork
          ? 0.0
          : Math.min(0.45, parent.startP + 0.12);

        const twig = createGrowingBranch([origin.clone(), mid, tip], barkMat, {
          tubularSegments: 10,
          radialSegments: 5,
          baseRadius: 0.015,
          tipRadius: 0.004,
          startP: twigStartP,
          endP: Math.min(0.88, twigStartP + 0.65),
          initialGrowth: twigInitG,
          castShadow: false,
        });
        fineTwigs.push(twig);
        branches.push(twig);
      }
    }

    for (const b of branches) {
      disposables.push(b.geometry);
      treeRoot.add(b.mesh);
    }

    // =========================================================================
    // 2. SCULPTURAL SOMEI YOSHINO BOUQUETS -> BILLOWING FULL-BLOOM CLOUD CANOPY
    //    Scroll 0%: ~680 tightly-clustered twig-hugging blossoms forming ~60 lush
    //               overlapping cherry bouquets (ZERO scattered confetti!).
    //    Scroll 0% -> 100%: Outer cloud shells + weeping tip clouds bloom wave-by-wave
    //               into ~2,300 sumptuous snow-blush full-bloom sakura clouds!
    // =========================================================================
    const blossoms: BlossomNode[] = [];
    const buds: BudNode[] = [];

    function addBlossomCloudPuff(
      center: THREE.Vector3,
      radiusX: number,
      radiusY: number,
      radiusZ: number,
      coreCount: number,
      canopyCount: number,
      waveBaseP: number
    ) {
      // Layer A: Flowing, layered twig-hugging cherry cloud ribbons visible right at 0%!
      const coreRX = radiusX * 0.56;
      const coreRY = radiusY * 0.43;
      const coreRZ = radiusZ * 0.46;
      for (let i = 0; i < coreCount; i += 1) {
        const theta = rand() * Math.PI * 2;
        const cosPhi = -0.52 + rand() * 1.52;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
        const r = Math.pow(rand(), 0.72);

        const dx = Math.cos(theta) * sinPhi * coreRX * r;
        const dy = cosPhi * coreRY * r;
        const dz = Math.sin(theta) * sinPhi * coreRZ * r;
        const pos = new THREE.Vector3(
          center.x + dx,
          center.y + dy,
          center.z + dz
        );

        const normY = clamp01((dy / Math.max(0.05, coreRY) + 0.6) / 1.5);
        const normFront = clamp01((dz / Math.max(0.05, coreRZ) + 0.8) / 1.6);
        const lightFactor = clamp01(
          normY * 0.62 + normFront * 0.24 + r * 0.22 - 0.08 + (rand() - 0.5) * 0.12
        );

        const outDir = new THREE.Vector3(dx, dy + 0.18, dz + 0.28).normalize();
        const rot = new THREE.Euler(
          Math.asin(Math.max(-1, Math.min(1, -outDir.y))) + (rand() - 0.5) * 0.7,
          Math.atan2(outDir.x, outDir.z) + (rand() - 0.5) * 0.7,
          rand() * Math.PI * 2
        );

        blossoms.push({
          pos,
          rot,
          targetScale: 0.27 + rand() * 0.16,
          startP: 0.0,
          fullP: 0.32 + rand() * 0.18,
          initialStage: 0.84 + rand() * 0.16,
          phase: rand() * Math.PI * 2,
          lightFactor,
        });

        // Tuck 2-3 plump crimson-pink buds tightly onto the bouquet edge at 0%
        if (i % 5 === 0) {
          const budPos = center
            .clone()
            .add(new THREE.Vector3(dx * 1.18, dy * 1.15, dz * 1.18));
          buds.push({
            pos: budPos,
            rot: rot.clone(),
            targetScale: 0.64 + rand() * 0.24,
            appearP: 0.0,
            openP: Math.min(0.88, waveBaseP + 0.14),
            initialStage: 0.78 + rand() * 0.2,
          });
        }
      }

      // Layer B: Billowing full-bloom outer cloud shell that bursts open on scroll 0% -> 100%!
      for (let i = 0; i < canopyCount; i += 1) {
        const theta = rand() * Math.PI * 2;
        const cosPhi = -0.55 + rand() * 1.55;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
        const r = coreCount > 0 ? 0.34 + Math.pow(rand(), 0.55) * 0.66 : Math.pow(rand(), 0.52);

        const dx = Math.cos(theta) * sinPhi * radiusX * r;
        const dy = cosPhi * radiusY * r;
        const dz = Math.sin(theta) * sinPhi * radiusZ * r;
        const pos = new THREE.Vector3(
          center.x + dx,
          center.y + dy,
          center.z + dz
        );

        const normY = clamp01((dy / Math.max(0.05, radiusY) + 0.6) / 1.5);
        const normFront = clamp01((dz / Math.max(0.05, radiusZ) + 0.8) / 1.6);
        const lightFactor = clamp01(
          normY * 0.62 + normFront * 0.24 + r * 0.24 - 0.1 + (rand() - 0.5) * 0.14
        );

        const outDir = new THREE.Vector3(dx, dy + 0.15, dz + 0.25).normalize();
        const rot = new THREE.Euler(
          Math.asin(Math.max(-1, Math.min(1, -outDir.y))) + (rand() - 0.5) * 0.8,
          Math.atan2(outDir.x, outDir.z) + (rand() - 0.5) * 0.8,
          rand() * Math.PI * 2
        );

        const stagger = rand() * 0.22;
        const startP = clamp01(waveBaseP + stagger);
        const fullP = Math.min(0.98, startP + 0.18 + rand() * 0.12);

        blossoms.push({
          pos,
          rot,
          targetScale: 0.25 + rand() * 0.18,
          startP,
          fullP,
          initialStage: 0.0,
          phase: rand() * Math.PI * 2,
          lightFactor,
        });

        // Pre-bloom crimson buds swell right before each outer scroll wave opens!
        if (i % 6 === 0) {
          buds.push({
            pos: pos.clone(),
            rot: rot.clone(),
            targetScale: 0.66 + rand() * 0.3,
            appearP: Math.max(0.02, startP - 0.1),
            openP: Math.min(0.99, startP + 0.08),
            initialStage: 0.0,
          });
        }
      }
    }

    // Distance-from-trunk-heart wave helper: inner canopy blooms first, sweeping gracefully outward!
    const treeHeart = new THREE.Vector3(-0.25, 0.45, 0);
    function radialWaveP(pt: THREE.Vector3, minP: number, maxP: number) {
      const dist = clamp01(pt.distanceTo(treeHeart) / 5.8);
      return lerp(minP, maxP, dist);
    }

    // 1) Sculptural bouquets -> billowing dome puffs along all 36 fine calligraphic twigs
    for (let i = 0; i < fineTwigs.length; i += 1) {
      const twig = fineTwigs[i];
      const ptMid = twig.curve.getPointAt(0.52);
      const ptTip = twig.curve.getPointAt(0.96);
      const hasCore = twig.initialGrowth >= 0.58;

      addBlossomCloudPuff(
        ptMid,
        0.6,
        0.42,
        0.5,
        hasCore ? 14 : 0,
        10,
        radialWaveP(ptMid, 0.05, 0.52)
      );
      addBlossomCloudPuff(
        ptTip,
        0.78,
        0.5,
        0.62,
        0,
        20,
        radialWaveP(ptTip, 0.18, 0.72)
      );
    }

    // 2) Secondary limb crown bouquets -> lush full canopy expansion
    for (let i = 0; i < secondaryLimbs.length; i += 1) {
      const limb = secondaryLimbs[i];
      const ptInner = limb.curve.getPointAt(0.62);
      const ptTip = limb.curve.getPointAt(0.96);
      const hasCore = limb.initialGrowth >= 0.68;

      addBlossomCloudPuff(
        ptInner,
        0.66,
        0.44,
        0.52,
        hasCore ? 13 : 0,
        10,
        radialWaveP(ptInner, 0.04, 0.46)
      );
      addBlossomCloudPuff(
        ptTip,
        0.82,
        0.52,
        0.64,
        0,
        15,
        radialWaveP(ptTip, 0.16, 0.68)
      );
    }

    // 3) Primary bough sweep bouquets (mid-inner bridge + mid + outer full-bloom sweep)
    for (let i = 0; i < primaryBoughs.length; i += 1) {
      const bough = primaryBoughs[i];
      const ptBridge = bough.curve.getPointAt(0.42);
      const ptMid = bough.curve.getPointAt(0.65);
      const ptTip = bough.curve.getPointAt(0.96);

      addBlossomCloudPuff(
        ptBridge,
        0.58,
        0.38,
        0.48,
        9,
        6,
        radialWaveP(ptBridge, 0.02, 0.36)
      );
      addBlossomCloudPuff(
        ptMid,
        0.7,
        0.44,
        0.54,
        12,
        9,
        radialWaveP(ptMid, 0.03, 0.42)
      );
      addBlossomCloudPuff(
        ptTip,
        0.86,
        0.54,
        0.66,
        0,
        16,
        radialWaveP(ptTip, 0.22, 0.72)
      );
    }

    const blossomGeo = createPetiteSakuraBlossomGeometry();
    const budGeo = createCherryBudGeometry();
    disposables.push(blossomGeo, budGeo);

    const blossomMesh = new THREE.InstancedMesh(
      blossomGeo,
      blossomMat,
      blossoms.length
    );
    blossomMesh.castShadow = true;
    blossomMesh.receiveShadow = true;
    blossomMesh.frustumCulled = false;
    treeRoot.add(blossomMesh);

    const budMesh = new THREE.InstancedMesh(budGeo, budMat, buds.length);
    budMesh.frustumCulled = false;
    treeRoot.add(budMesh);

    // Pre-allocate instance colors buffer for smooth Night <-> Dawn volumetric cloud shading
    const colorAttr = new THREE.InstancedBufferAttribute(
      new Float32Array(blossoms.length * 3),
      3
    );
    blossomMesh.instanceColor = colorAttr;

    // =========================================================================
    // 3. WEIGHTLESS DRIFTING SAKURA PETALS (Sakura Fubuki) & LIGHT MOTES
    // =========================================================================
    const PETAL_COUNT = 105;
    const driftGeo = createSakuraPetalGeometry(0.15, 0.125, 6, 8);
    disposables.push(driftGeo);

    const driftMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xfff0f5),
      vertexColors: true,
      roughness: 0.36,
      metalness: 0.0,
      sheen: 0.82,
      sheenColor: new THREE.Color(0xffe6ef),
      transparent: true,
      opacity: 0.88,
      envMapIntensity: 0.55,
      emissive: new THREE.Color(0xe69ab6),
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
    });

    const driftMesh = new THREE.InstancedMesh(driftGeo, driftMat, PETAL_COUNT);
    driftMesh.frustumCulled = false;
    scene.add(driftMesh);

    const driftingPetals: DriftingPetalState[] = Array.from(
      { length: PETAL_COUNT },
      (_, idx) => ({
        x: -7.5 + rand() * 15.0,
        y: -4.5 + rand() * 9.5,
        z: -3.5 + rand() * 4.5,
        vx: 0.18 + rand() * 0.3,
        vy: -(0.16 + rand() * 0.26),
        rx: rand() * Math.PI * 2,
        ry: rand() * Math.PI * 2,
        rz: rand() * Math.PI * 2,
        vrx: (rand() - 0.5) * 1.0,
        vry: (rand() - 0.5) * 1.2,
        vrz: (rand() - 0.5) * 0.8,
        scale: 0.55 + (idx % 6) * 0.075,
        phase: rand() * Math.PI * 2,
      })
    );

    const moteCount = 110;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = -8.0 + rand() * 16.0;
      motePositions[i * 3 + 1] = -4.2 + rand() * 9.2;
      motePositions[i * 3 + 2] = -4.2 + rand() * 5.6;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(motePositions, 3)
    );
    disposables.push(moteGeo);

    const moteMat = new THREE.PointsMaterial({
      size: 0.065,
      map: haloTexture,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(0xffe8f0),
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    // =========================================================================
    // DUAL ATMOSPHERE VOLUMETRIC COLOR PALETTES (Kyoto Night <-> Spring Dawn)
    // =========================================================================
    const nightFog = new THREE.Color(0x0b0d15);
    const dawnFog = new THREE.Color(0xf6f2ee);
    const nightMoon = new THREE.Color(0xf6d8e4);
    const dawnMoon = new THREE.Color(0xf7c6d7);
    const nightAura = new THREE.Color(0xc97d9f);
    const dawnAura = new THREE.Color(0xeba8c0);
    const nightBarkTint = new THREE.Color(0xa68e98);
    const dawnBarkTint = new THREE.Color(0xc6b3b8);
    const nightHemiGround = new THREE.Color(0x191526);
    const dawnHemiGround = new THREE.Color(0xe6d6d8);

    // Volumetric cloud shading stops (Shadowed Cloud Core -> Sunlit/Moonlit Snow-Blush Rim)
    const nightCloudShadow = new THREE.Color(0x9a647c);
    const nightCloudMid = new THREE.Color(0xf0c2d3);
    const nightCloudHighlight = new THREE.Color(0xfff6f9);

    const dawnCloudShadow = new THREE.Color(0xc97896);
    const dawnCloudMid = new THREE.Color(0xf0b2c6);
    const dawnCloudHighlight = new THREE.Color(0xffe6ee);

    const curShadow = nightCloudShadow.clone();
    const curMid = nightCloudMid.clone();
    const curHighlight = nightCloudHighlight.clone();
    const tmpColor = new THREE.Color();

    const nightDrift = new THREE.Color(0xfff0f5);
    const dawnDrift = new THREE.Color(0xeb9eb8);
    const nightMote = new THREE.Color(0xffe8f0);
    const dawnMote = new THREE.Color(0xd9809f);

    let smoothP = clamp01(progressRef.current);
    let lastAtmosphereBlend = -1;
    let dawnBlend = atmosphereRef.current === "dawn" ? 1 : 0;

    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const currentLook = new THREE.Vector3(
      initCompact ? 0 : 0.05,
      initCompact ? -0.28 : 0.08,
      0
    );
    const clock = new THREE.Clock();
    let rafId = 0;

    function refreshCloudColors(blend: number) {
      curShadow.copy(nightCloudShadow).lerp(dawnCloudShadow, blend);
      curMid.copy(nightCloudMid).lerp(dawnCloudMid, blend);
      curHighlight.copy(nightCloudHighlight).lerp(dawnCloudHighlight, blend);

      const arr = colorAttr.array as Float32Array;
      for (let i = 0; i < blossoms.length; i += 1) {
        const lf = blossoms[i].lightFactor;
        if (lf < 0.5) {
          tmpColor.copy(curShadow).lerp(curMid, lf / 0.5);
        } else {
          tmpColor.copy(curMid).lerp(curHighlight, (lf - 0.5) / 0.5);
        }
        arr[i * 3] = tmpColor.r;
        arr[i * 3 + 1] = tmpColor.g;
        arr[i * 3 + 2] = tmpColor.b;
      }
      colorAttr.needsUpdate = true;
    }

    refreshCloudColors(dawnBlend);

    function animate() {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = prefersReducedMotion ? 1.5 : clock.elapsedTime;
      const targetDawn = atmosphereRef.current === "dawn" ? 1 : 0;
      dawnBlend += (targetDawn - dawnBlend) * 0.09;
      const isDawn = targetDawn === 1;

      if (Math.abs(dawnBlend - lastAtmosphereBlend) > 0.004) {
        lastAtmosphereBlend = dawnBlend;
        refreshCloudColors(dawnBlend);
      }

      // Smooth Night <-> Dawn environment transitions
      fog.color.lerp(isDawn ? dawnFog : nightFog, 0.09);
      moonMat.color.lerp(isDawn ? dawnMoon : nightMoon, 0.09);
      moonMat.opacity += ((isDawn ? 0.3 : 0.4) - moonMat.opacity) * 0.09;
      canopyAuraMat.color.lerp(isDawn ? dawnAura : nightAura, 0.09);
      canopyAuraMat.opacity +=
        ((isDawn ? 0.28 : 0.24) - canopyAuraMat.opacity) * 0.09;

      barkMat.color.lerp(isDawn ? dawnBarkTint : nightBarkTint, 0.09);
      hemiLight.groundColor.lerp(
        isDawn ? dawnHemiGround : nightHemiGround,
        0.09
      );
      hemiLight.intensity +=
        ((isDawn ? 0.94 : 0.62) - hemiLight.intensity) * 0.09;
      keyLight.intensity +=
        ((isDawn ? 1.24 : 1.38) - keyLight.intensity) * 0.09;
      uplight.intensity += ((isDawn ? 2.5 : 12.5) - uplight.intensity) * 0.09;
      rimLight.intensity += ((isDawn ? 4.2 : 11.0) - rimLight.intensity) * 0.09;

      blossomMat.emissiveIntensity +=
        ((isDawn ? 0.015 : 0.07) - blossomMat.emissiveIntensity) * 0.09;
      driftMat.color.lerp(isDawn ? dawnDrift : nightDrift, 0.09);
      driftMat.emissiveIntensity +=
        ((isDawn ? 0.015 : 0.08) - driftMat.emissiveIntensity) * 0.09;
      moteMat.color.lerp(isDawn ? dawnMote : nightMote, 0.09);
      moteMat.opacity += ((isDawn ? 0.28 : 0.38) - moteMat.opacity) * 0.09;

      // Smoothly follow full-page scroll progress [0, 1]
      smoothP += (clamp01(progressRef.current) - smoothP) * 0.075;
      const p = smoothP;

      pointer.sx += (pointer.nx - pointer.sx) * 0.04;
      pointer.sy += (pointer.ny - pointer.sy) * 0.04;

      // Responsive Full-Tree Framing (steady graceful pullback revealing full umbrella canopy!)
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      const aspect = w / h;
      const isCompact = w < 768;

      const targetX = isCompact
        ? lerp(-0.15, -0.22, p)
        : lerp(-2.35, -1.75, p);
      const targetY = isCompact
        ? lerp(-0.35, -0.24, p)
        : lerp(-0.58, -0.34, p);
      const targetScale = isCompact
        ? Math.max(0.46, Math.min(0.62, aspect * 1.15))
        : Math.max(0.66, Math.min(0.82, aspect * 0.52));

      treeRoot.position.x += (targetX - treeRoot.position.x) * 0.07;
      treeRoot.position.y += (targetY - treeRoot.position.y) * 0.07;
      const nextScale =
        treeRoot.scale.x + (targetScale - treeRoot.scale.x) * 0.07;
      treeRoot.scale.setScalar(nextScale);

      // Gentle breeze whisper only (NEVER spins or rotates!)
      treeRoot.rotation.set(
        Math.cos(elapsed * 0.38) * 0.008,
        Math.sin(elapsed * 0.42) * 0.014,
        Math.sin(elapsed * 0.34) * 0.006
      );

      // Pull back gracefully from Frame 1 so the entire sweeping umbrella cherry tree frames the Hero cleanly!
      const camZ = isCompact ? lerp(11.4, 13.4, p) : lerp(9.8, 11.4, p);
      const camY = isCompact ? lerp(0.15, 0.28, p) : lerp(0.18, 0.32, p);
      const lookY = isCompact ? lerp(-0.28, 0.14, p) : lerp(0.08, 0.24, p);

      desiredPos.set(
        (isCompact ? 0 : 0.12) + pointer.sx * 0.12,
        camY - pointer.sy * 0.08,
        camZ
      );
      desiredLook.set(isCompact ? 0 : 0.05, lookY, 0);
      camera.position.lerp(desiredPos, 0.075);
      currentLook.lerp(desiredLook, 0.075);
      camera.lookAt(currentLook);

      moonSprite.position.set(
        lerp(-2.5, -1.6, p) + pointer.sx * 0.14,
        lerp(1.15, 1.85, p) - pointer.sy * 0.08,
        -5.4
      );
      canopyAura.position.set(
        lerp(-2.1, -0.6, p),
        lerp(0.55, 1.25, p),
        -4.4
      );
      const auraS = lerp(8.8, 13.8, p);
      canopyAura.scale.set(auraS, auraS * 0.82, 1);

      // 1) Grow all 4 tiers of realistic cherry tree branches (trunk -> boughs -> limbs -> fine twigs)
      for (let i = 0; i < branches.length; i += 1) {
        branches[i].update(p);
      }

      // 2) Bloom ~1,850 petite 5-petal Somei Yoshino blossoms in billowing cloud waves
      for (let i = 0; i < blossoms.length; i += 1) {
        const b = blossoms[i];
        const raw = smoothstep(b.startP, b.fullP, p);
        const stage = lerp(b.initialStage, 1.0, raw);

        if (stage <= 0.008) {
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          blossomMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }

        const scale = b.targetScale * smoothstep(0.0, 1.0, stage);
        const sway = Math.sin(elapsed * 0.95 + b.phase) * 0.032;
        dummy.position.copy(b.pos);
        dummy.rotation.set(b.rot.x + sway, b.rot.y, b.rot.z);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        blossomMesh.setMatrixAt(i, dummy.matrix);
      }
      blossomMesh.instanceMatrix.needsUpdate = true;

      // 3) Swell crimson-pink buds right BEFORE blossom clouds burst open, then tuck away
      for (let i = 0; i < buds.length; i += 1) {
        const bd = buds[i];
        const appear = Math.max(
          bd.initialStage,
          smoothstep(bd.appearP, bd.appearP + 0.08, p)
        );
        const vanish = 1 - smoothstep(bd.openP, bd.openP + 0.09, p);
        const s = bd.targetScale * appear * vanish;
        if (s <= 0.01) {
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          budMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
        dummy.position.copy(bd.pos);
        dummy.rotation.copy(bd.rot);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        budMesh.setMatrixAt(i, dummy.matrix);
      }
      budMesh.instanceMatrix.needsUpdate = true;

      // 4) Immersive Sakura Fubuki (quiet ~10 drifting petals at top -> 105 swirling at full bloom!)
      const driftIntensity = lerp(0.12, 1.0, smoothstep(0.1, 0.92, p));
      const windStep = prefersReducedMotion
        ? 0
        : dt * (0.45 + driftIntensity * 0.85);

      for (let i = 0; i < PETAL_COUNT; i += 1) {
        const petal = driftingPetals[i];
        petal.x +=
          (petal.vx * (0.55 + driftIntensity * 0.7) +
            Math.sin(elapsed * 0.85 + petal.phase) * 0.16) *
          windStep;
        petal.y +=
          (petal.vy * (0.55 + driftIntensity * 0.5) +
            Math.cos(elapsed * 0.72 + petal.phase) * 0.08) *
          windStep;
        petal.rx += petal.vrx * windStep * 0.8;
        petal.ry += petal.vry * windStep * 0.85;
        petal.rz += petal.vrz * windStep * 0.7;

        if (petal.x > 7.8 || petal.y < -4.6) {
          petal.x = -7.2 + Math.random() * 11.5;
          petal.y = 4.2 + Math.random() * 1.8;
          petal.z = -3.4 + Math.random() * 4.4;
        }

        const threshold = i / PETAL_COUNT;
        const reveal = smoothstep(
          threshold * 0.92,
          threshold * 0.92 + 0.12,
          driftIntensity
        );
        dummy.position.set(petal.x, petal.y, petal.z);
        dummy.rotation.set(petal.rx, petal.ry, petal.rz);
        dummy.scale.setScalar(petal.scale * reveal);
        dummy.updateMatrix();
        driftMesh.setMatrixAt(i, dummy.matrix);
      }
      driftMesh.instanceMatrix.needsUpdate = true;

      motes.rotation.y = elapsed * 0.012;
      motes.position.y = Math.sin(elapsed * 0.3) * 0.1;

      renderer.render(scene, camera);
    }

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);

      disposables.forEach((g) => g.dispose());
      barkColorMap.dispose();
      barkBumpMap.dispose();
      barkMat.dispose();
      blossomMat.dispose();
      budMat.dispose();
      driftMat.dispose();
      moteMat.dispose();
      moonMat.dispose();
      canopyAuraMat.dispose();
      haloTexture.dispose();
      moonTexture.dispose();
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
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
