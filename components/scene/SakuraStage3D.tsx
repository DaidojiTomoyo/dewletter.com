"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { SakuraAtmosphere } from "@/lib/i18n";

interface SakuraStage3DProps {
  /** Continuous scroll progress in [0, 3] across the 4 growth acts */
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

/**
 * Botanical 3D Sakura Petal Geometry (Somei Yoshino / Yaezakura):
 * - Plump, softly rounded obovate lobes with a delicate central heart cleft
 * - Tactile porcelain-jade spoon cupping, graceful arch, and micro-vein ribs
 * - Botanical blush-rose heart transitioning to luminous sakura-ivory outer rim
 */
function createSakuraPetalGeometry(
  length = 1.16,
  maxWidth = 0.94,
  uSegs = 26,
  vSegs = 30
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const baseColor = new THREE.Color("#c25279");
  const midColor = new THREE.Color("#eea4bc");
  const tipColor = new THREE.Color("#fdebf1");
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= vSegs; iv += 1) {
    const v = iv / vSegs;
    const halfW = cubicBezier(0.035, 0.28, 0.62, 0.37, v) * maxWidth;

    for (let iu = 0; iu <= uSegs; iu += 1) {
      const u = (iu / uSegs) * 2 - 1;
      const absU = Math.abs(u);

      const outerRound =
        0.215 * Math.pow(Math.max(0, (absU - 0.34) / 0.66), 1.85);
      const centerNotch = 0.095 * Math.exp(-Math.pow(u / 0.16, 2));
      const tipProfile = 1 - (outerRound + centerNotch) * Math.pow(v, 1.35);

      const x = u * halfW;
      const y = v * length * tipProfile;

      const cup = (1 - u * u) * -0.215 * Math.sin(v * Math.PI);
      const arch =
        Math.sin(v * Math.PI * 0.85) * 0.2 - Math.pow(v, 2.75) * 0.14;
      const vein =
        Math.cos(u * Math.PI * 5.0) *
        0.008 *
        Math.sin(v * Math.PI) *
        (1 - 0.42 * absU);
      const z = cup + arch + vein;

      positions.push(x, y, z);
      uvs.push((u + 1) * 0.5, v);

      const colorT = Math.min(1, Math.pow(v, 0.85) + absU * 0.13);
      if (colorT < 0.44) {
        tmpColor.copy(baseColor).lerp(midColor, colorT / 0.44);
      } else {
        tmpColor.copy(midColor).lerp(tipColor, (colorT - 0.44) / 0.56);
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
 * Tender Young Cherry Leaf (若叶 · Yamazakura Bronze-Rose Spring Leaf)
 * - Elliptic-lanceolate silhouette with gentle organic midrib fold & arch
 * - Subtle copper-rose tip blush to bronze-plum stem vertex gradient
 */
function createSakuraLeafGeometry(
  length = 0.62,
  maxWidth = 0.25,
  uSegs = 12,
  vSegs = 18
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const stemColor = new THREE.Color("#4f3840");
  const midColor = new THREE.Color("#735259");
  const tipColor = new THREE.Color("#a86a76");
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= vSegs; iv += 1) {
    const v = iv / vSegs;
    const halfW =
      Math.pow(Math.sin(v * Math.PI), 0.78) * (1 - 0.18 * v) * maxWidth;

    for (let iu = 0; iu <= uSegs; iu += 1) {
      const u = (iu / uSegs) * 2 - 1;
      const absU = Math.abs(u);

      const x = u * halfW;
      const y = v * length;
      // Gentle V-fold along midrib + graceful downward arch toward tip
      const fold = absU * 0.048 * Math.sin(v * Math.PI);
      const arch = Math.sin(v * Math.PI * 0.85) * 0.075 - Math.pow(v, 2.3) * 0.1;
      const z = fold + arch;

      positions.push(x, y, z);
      uvs.push((u + 1) * 0.5, v);

      if (v < 0.55) {
        tmpColor.copy(stemColor).lerp(midColor, v / 0.55);
      } else {
        tmpColor.copy(midColor).lerp(tipColor, (v - 0.55) / 0.45);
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
 * Real-time Parametric Growing 3D Branch (Parallel-Transport Bishop Frames)
 * - Smoothly extrudes along a CatmullRomCurve3 from 0..growth with arc-length accuracy
 * - Thickens organically at the base as it matures, pinching closed at the living shoot tip
 */
interface GrowingBranch {
  curve: THREE.CatmullRomCurve3;
  mesh: THREE.Mesh;
  geometry: THREE.BufferGeometry;
  update: (growth: number) => void;
}

function createGrowingBranch(
  controlPoints: THREE.Vector3[],
  material: THREE.Material,
  tubularSegments: number,
  radialSegments: number,
  baseRadius: number,
  tipRadius: number,
  castShadow = true
): GrowingBranch {
  const curve = new THREE.CatmullRomCurve3(controlPoints);
  const tableLen = 128;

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
  mesh.castShadow = castShadow;
  mesh.receiveShadow = castShadow;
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

  function update(rawGrowth: number) {
    const growth = clamp01(rawGrowth);
    if (Math.abs(growth - lastGrowth) < 0.00035) return;
    lastGrowth = growth;

    if (growth <= 0.004) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;

    const maturity = 0.56 + 0.44 * growth;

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

      let radius = lerp(baseRadius * maturity, tipRadius, Math.pow(frac, 0.72));
      const tipBlend = frac > 0.91 ? (frac - 0.91) / 0.09 : 0;
      if (tipBlend > 0) {
        radius *= Math.cos(tipBlend * (Math.PI / 2));
      }

      const ringOffset = i * ringStride;
      for (let j = 0; j <= radialSegments; j += 1) {
        const c = cosTable[j];
        const s = sinTable[j];
        tmpDir
          .set(
            c * tmpN.x + s * tmpB.x,
            c * tmpN.y + s * tmpB.y,
            c * tmpN.z + s * tmpB.z
          )
          .normalize();

        const vIdx = (ringOffset + j) * 3;
        positions[vIdx] = tmpPos.x + tmpDir.x * radius;
        positions[vIdx + 1] = tmpPos.y + tmpDir.y * radius;
        positions[vIdx + 2] = tmpPos.z + tmpDir.z * radius;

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
  }

  return { curve, mesh, geometry, update };
}

/** Studio softbox environment calibrated for velvet-jade porcelain sheen */
function createSakuraStudioEnv(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x16121f);

  const overhead = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 10),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.75, 1.55, 1.72),
      side: THREE.DoubleSide,
    })
  );
  overhead.position.set(0, 8, 2);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  const leftSoft = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 12),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.85, 1.25, 1.52),
      side: THREE.DoubleSide,
    })
  );
  leftSoft.position.set(-9, 1.5, 3);
  leftSoft.rotation.y = Math.PI / 2.2;
  envScene.add(leftSoft);

  const rightSoft = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 12),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.15, 1.32, 1.95),
      side: THREE.DoubleSide,
    })
  );
  rightSoft.position.set(9, 1, 2);
  rightSoft.rotation.y = -Math.PI / 2.2;
  envScene.add(rightSoft);

  const bottomSoft = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.65, 0.5, 0.62),
      side: THREE.DoubleSide,
    })
  );
  bottomSoft.position.set(0, -7.5, 1);
  bottomSoft.rotation.x = -Math.PI / 2;
  envScene.add(bottomSoft);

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

function createSoftHaloTexture() {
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
    grad.addColorStop(0, "rgba(255,248,251,0.92)");
    grad.addColorStop(0.28, "rgba(248,198,218,0.48)");
    grad.addColorStop(0.62, "rgba(220,148,180,0.14)");
    grad.addColorStop(1, "rgba(220,148,180,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Soft celestial moon / dawn-sun mist disc behind the left sakura bough */
function createCelestialDiscTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, "rgba(255,245,249,0.52)");
    grad.addColorStop(0.36, "rgba(250,225,235,0.28)");
    grad.addColorStop(0.46, "rgba(242,190,210,0.08)");
    grad.addColorStop(1, "rgba(242,190,210,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

interface BlossomRig {
  group: THREE.Group;
  outerPivots: THREE.Group[];
  innerPivots: THREE.Group[];
  stamenGroup: THREE.Group;
  targetScale: number;
  baseRotation: [number, number, number];
  startP: number;
  fullP: number;
  initialStage: number;
  phase: number;
}

function createSakuraBlossom(
  petalGeo: THREE.BufferGeometry,
  outerMat: THREE.MeshPhysicalMaterial,
  innerMat: THREE.MeshPhysicalMaterial,
  stamenStemMat: THREE.MeshStandardMaterial,
  antherMat: THREE.MeshStandardMaterial,
  calyxMat: THREE.MeshStandardMaterial,
  sepalMat: THREE.MeshStandardMaterial,
  disposables: THREE.BufferGeometry[],
  opts: {
    targetScale: number;
    position: THREE.Vector3;
    rotation: [number, number, number];
    startP: number;
    fullP: number;
    initialStage?: number;
    phase: number;
    castShadow?: boolean;
    simplifiedStamens?: boolean;
  }
): BlossomRig {
  const castShadow = opts.castShadow ?? true;
  const group = new THREE.Group();
  group.position.copy(opts.position);
  group.rotation.set(opts.rotation[0], opts.rotation[1], opts.rotation[2]);

  const centerGeo = new THREE.SphereGeometry(0.18, 20, 14);
  centerGeo.scale(1, 1, 0.62);
  disposables.push(centerGeo);
  const centerMesh = new THREE.Mesh(centerGeo, calyxMat);
  centerMesh.position.z = -0.02;
  centerMesh.receiveShadow = castShadow;
  group.add(centerMesh);

  const cupGeo = new THREE.ConeGeometry(0.18, 0.26, 10);
  cupGeo.rotateX(Math.PI / 2);
  disposables.push(cupGeo);
  const cupMesh = new THREE.Mesh(cupGeo, sepalMat);
  cupMesh.position.z = -0.16;
  cupMesh.castShadow = castShadow;
  group.add(cupMesh);

  const outerPivots: THREE.Group[] = [];
  for (let i = 0; i < 5; i += 1) {
    const radial = new THREE.Group();
    radial.rotation.z = (i * Math.PI * 2) / 5 + 0.22 + opts.phase * 0.2;

    const pivot = new THREE.Group();
    pivot.position.y = 0.07;
    const petal = new THREE.Mesh(petalGeo, outerMat);
    petal.rotation.x = 0.06;
    petal.castShadow = castShadow;
    petal.receiveShadow = castShadow;
    pivot.add(petal);
    radial.add(pivot);
    group.add(radial);
    outerPivots.push(pivot);
  }

  const innerPivots: THREE.Group[] = [];
  for (let i = 0; i < 5; i += 1) {
    const radial = new THREE.Group();
    radial.rotation.z = ((i + 0.5) * Math.PI * 2) / 5 + 0.22 + opts.phase * 0.2;

    const pivot = new THREE.Group();
    pivot.position.y = 0.055;
    pivot.position.z = 0.065;
    const petal = new THREE.Mesh(petalGeo, innerMat);
    petal.scale.set(0.68, 0.7, 0.78);
    petal.castShadow = castShadow;
    petal.receiveShadow = castShadow;
    pivot.add(petal);
    radial.add(pivot);
    group.add(radial);
    innerPivots.push(pivot);
  }

  const stamenGroup = new THREE.Group();
  const antherGeo = new THREE.SphereGeometry(0.029, 10, 10);
  disposables.push(antherGeo);

  const stamenCount = opts.simplifiedStamens ? 12 : 22;
  for (let i = 0; i < stamenCount; i += 1) {
    const ring = i < (opts.simplifiedStamens ? 5 : 9) ? 0 : 1;
    const ringTotal = opts.simplifiedStamens
      ? ring === 0
        ? 5
        : 7
      : ring === 0
        ? 9
        : 13;
    const angle = (i / ringTotal) * Math.PI * 2 + ring * 0.34;
    const spread = ring === 0 ? 0.23 : 0.42;
    const height = ring === 0 ? 0.45 : 0.36;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(angle) * 0.04, Math.sin(angle) * 0.04, 0.03),
      new THREE.Vector3(
        Math.cos(angle) * spread * 0.62,
        Math.sin(angle) * spread * 0.62,
        height * 0.66
      ),
      new THREE.Vector3(
        Math.cos(angle) * spread,
        Math.sin(angle) * spread,
        height
      ),
    ]);
    const stemGeo = new THREE.TubeGeometry(curve, 8, 0.0085, 6, false);
    disposables.push(stemGeo);
    stamenGroup.add(new THREE.Mesh(stemGeo, stamenStemMat));

    const anther = new THREE.Mesh(antherGeo, antherMat);
    anther.position.set(
      Math.cos(angle) * spread,
      Math.sin(angle) * spread,
      height
    );
    stamenGroup.add(anther);
  }
  group.add(stamenGroup);

  return {
    group,
    outerPivots,
    innerPivots,
    stamenGroup,
    targetScale: opts.targetScale,
    baseRotation: opts.rotation,
    startP: opts.startP,
    fullP: opts.fullP,
    initialStage: opts.initialStage ?? 0,
    phase: opts.phase,
  };
}

interface ClosedBudRig {
  group: THREE.Group;
  targetScale: number;
  startP: number;
  fullP: number;
  initialStage: number;
  phase: number;
  baseRotation: [number, number, number];
}

function createClosedBud(
  budMat: THREE.Material,
  sepalMat: THREE.Material,
  disposables: THREE.BufferGeometry[],
  opts: {
    position: THREE.Vector3;
    rotation: [number, number, number];
    targetScale: number;
    startP: number;
    fullP: number;
    initialStage?: number;
    phase: number;
  }
): ClosedBudRig {
  const group = new THREE.Group();
  group.position.copy(opts.position);
  group.rotation.set(opts.rotation[0], opts.rotation[1], opts.rotation[2]);

  const budBodyGeo = new THREE.SphereGeometry(0.115, 16, 16);
  budBodyGeo.scale(0.82, 1.42, 0.82);
  disposables.push(budBodyGeo);
  const budBody = new THREE.Mesh(budBodyGeo, budMat);
  budBody.position.y = 0.095;
  budBody.castShadow = true;
  group.add(budBody);

  const budCapGeo = new THREE.ConeGeometry(0.08, 0.13, 10);
  budCapGeo.rotateX(Math.PI);
  disposables.push(budCapGeo);
  const budCap = new THREE.Mesh(budCapGeo, sepalMat);
  budCap.position.y = -0.04;
  group.add(budCap);

  return {
    group,
    targetScale: opts.targetScale,
    startP: opts.startP,
    fullP: opts.fullP,
    initialStage: opts.initialStage ?? 0,
    phase: opts.phase,
    baseRotation: opts.rotation,
  };
}

interface LeafRig {
  mesh: THREE.Mesh;
  targetScale: number;
  startP: number;
  fullP: number;
  initialStage: number;
  baseRotation: [number, number, number];
  phase: number;
}

function createSpringLeaf(
  leafGeo: THREE.BufferGeometry,
  leafMat: THREE.Material,
  opts: {
    position: THREE.Vector3;
    rotation: [number, number, number];
    targetScale: number;
    startP: number;
    fullP: number;
    initialStage?: number;
    phase: number;
  }
): LeafRig {
  const mesh = new THREE.Mesh(leafGeo, leafMat);
  mesh.position.copy(opts.position);
  mesh.rotation.set(opts.rotation[0], opts.rotation[1], opts.rotation[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return {
    mesh,
    targetScale: opts.targetScale,
    startP: opts.startP,
    fullP: opts.fullP,
    initialStage: opts.initialStage ?? 0,
    baseRotation: opts.rotation,
    phase: opts.phase,
  };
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
  isBackground: boolean;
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
    renderer.toneMappingExposure = 0.99;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0x0b0d15, 0.04);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.set(-0.22, -0.06, 6.35);

    const envRT = createSakuraStudioEnv(renderer);
    scene.environment = envRT.texture;

    // Rich Gallery Lighting
    const hemiLight = new THREE.HemisphereLight(0xffecf3, 0x1a1728, 0.58);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4f8, 1.24);
    keyLight.position.set(-4.2, 4.4, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -4.6;
    keyLight.shadow.camera.right = 4.6;
    keyLight.shadow.camera.top = 4.6;
    keyLight.shadow.camera.bottom = -4.6;
    keyLight.shadow.bias = -0.0008;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 4.5;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf6a9c6, 8.6, 16, 1.65);
    rimLight.position.set(-4.6, 2.2, -2.0);
    scene.add(rimLight);

    const warmCoreLight = new THREE.PointLight(0xf5cf96, 2.9, 8.5, 2);
    warmCoreLight.position.set(-1.35, 0.12, 1.35);
    scene.add(warmCoreLight);

    const disposables: THREE.BufferGeometry[] = [];

    // =========================================================================
    // CELESTIAL MOONLIGHT / DAWN-MIST AURA BEHIND THE LEFT SAKURA STAGE
    // =========================================================================
    const haloTexture = createSoftHaloTexture();
    const celestialTexture = createCelestialDiscTexture();

    const moonDiscMat = new THREE.SpriteMaterial({
      map: celestialTexture,
      color: new THREE.Color(0xf4d2e0),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const moonDisc = new THREE.Sprite(moonDiscMat);
    moonDisc.scale.set(4.9, 4.9, 1);
    moonDisc.position.set(-1.95, 0.55, -3.6);
    scene.add(moonDisc);

    const haloMaterial = new THREE.SpriteMaterial({
      map: haloTexture,
      color: new THREE.Color(0xc87a9c),
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const haloSprite = new THREE.Sprite(haloMaterial);
    haloSprite.scale.set(7.4, 7.4, 1);
    haloSprite.position.set(-1.65, 0.05, -2.8);
    scene.add(haloSprite);

    // Master Left-Anchored Growing Sakura Root
    const sakuraRoot = new THREE.Group();
    sakuraRoot.position.set(-1.58, -0.14, 0);
    sakuraRoot.scale.setScalar(0.84);
    scene.add(sakuraRoot);

    // Shared Botanical Geometries & Materials
    const petalGeo = createSakuraPetalGeometry(1.14, 0.92);
    const leafGeo = createSakuraLeafGeometry(0.64, 0.25);
    disposables.push(petalGeo, leafGeo);

    const outerPetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xfceef3),
      vertexColors: true,
      roughness: 0.36,
      metalness: 0.0,
      sheen: 0.92,
      sheenRoughness: 0.44,
      sheenColor: new THREE.Color(0xffd2e2),
      clearcoat: 0.22,
      clearcoatRoughness: 0.44,
      transmission: 0.18,
      thickness: 0.48,
      ior: 1.38,
      envMapIntensity: 0.62,
      emissive: new THREE.Color(0xea98b6),
      emissiveIntensity: 0.075,
      side: THREE.DoubleSide,
    });

    const innerPetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xf7d6e3),
      vertexColors: true,
      roughness: 0.32,
      metalness: 0.0,
      sheen: 0.96,
      sheenRoughness: 0.38,
      sheenColor: new THREE.Color(0xffe0ec),
      clearcoat: 0.26,
      clearcoatRoughness: 0.38,
      transmission: 0.14,
      thickness: 0.36,
      ior: 1.38,
      envMapIntensity: 0.65,
      emissive: new THREE.Color(0xe689aa),
      emissiveIntensity: 0.1,
      side: THREE.DoubleSide,
    });

    // Softer atmospheric depth-layer materials for the distant background sakura bough
    const bgPetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xb8869a),
      vertexColors: true,
      roughness: 0.56,
      metalness: 0.0,
      transparent: true,
      opacity: 0.46,
      envMapIntensity: 0.32,
      emissive: new THREE.Color(0x7d4c62),
      emissiveIntensity: 0.06,
      side: THREE.DoubleSide,
    });

    const bgBranchMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x231b24),
      roughness: 0.85,
      transparent: true,
      opacity: 0.52,
    });

    const leafMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xd8a8b2),
      vertexColors: true,
      roughness: 0.48,
      metalness: 0.02,
      sheen: 0.65,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0xe8a8b8),
      clearcoat: 0.18,
      side: THREE.DoubleSide,
    });

    const stamenStemMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xf0b5c7),
      roughness: 0.46,
      metalness: 0.04,
    });

    const antherMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xf2c574),
      roughness: 0.3,
      metalness: 0.22,
      emissive: new THREE.Color(0xf2be68),
      emissiveIntensity: 0.4,
    });

    const calyxMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xb84c71),
      roughness: 0.56,
      metalness: 0.0,
    });

    const sepalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x523744),
      roughness: 0.66,
      metalness: 0.02,
    });

    const branchMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x2e212a),
      roughness: 0.72,
      metalness: 0.06,
    });

    // =========================================================================
    // 1. FOREGROUND GROWING SAKURA TREE (5 Organic Curves)
    // =========================================================================
    const mainBranch = createGrowingBranch(
      [
        new THREE.Vector3(-3.3, -2.75, -0.9),
        new THREE.Vector3(-1.68, -1.62, -0.46),
        new THREE.Vector3(-0.56, -0.56, -0.18),
        new THREE.Vector3(-0.08, 0.14, -0.04),
        new THREE.Vector3(-0.48, 0.94, -0.22),
        new THREE.Vector3(-1.02, 1.54, -0.44),
        new THREE.Vector3(-1.46, 1.98, -0.58),
      ],
      branchMat,
      54,
      10,
      0.07,
      0.013
    );
    disposables.push(mainBranch.geometry);
    sakuraRoot.add(mainBranch.mesh);

    // Lower Rightward Side Twig (already sprouting gently at Act 01, finishes growing in Act 02)
    const lowerJunction = mainBranch.curve.getPointAt(0.41);
    const lowerTwig = createGrowingBranch(
      [
        lowerJunction.clone(),
        lowerJunction.clone().add(new THREE.Vector3(0.58, -0.15, 0.08)),
        lowerJunction.clone().add(new THREE.Vector3(1.24, -0.34, 0.14)),
      ],
      branchMat,
      24,
      8,
      0.029,
      0.008
    );
    disposables.push(lowerTwig.geometry);
    sakuraRoot.add(lowerTwig.mesh);

    // Mid-Left Accent Shoot (adds immediate botanical richness on lower-left stem)
    const midLeftJunction = mainBranch.curve.getPointAt(0.35);
    const midLeftTwig = createGrowingBranch(
      [
        midLeftJunction.clone(),
        midLeftJunction.clone().add(new THREE.Vector3(-0.46, 0.22, 0.02)),
        midLeftJunction.clone().add(new THREE.Vector3(-0.88, 0.42, -0.04)),
      ],
      branchMat,
      20,
      8,
      0.024,
      0.007
    );
    disposables.push(midLeftTwig.geometry);
    sakuraRoot.add(midLeftTwig.mesh);

    // Upper-Right Graceful Spray Twig (sprouts at u = 0.70 during Act 02 -> 03)
    const upperRightJunction = mainBranch.curve.getPointAt(0.7);
    const upperRightTwig = createGrowingBranch(
      [
        upperRightJunction.clone(),
        upperRightJunction.clone().add(new THREE.Vector3(0.48, 0.34, 0.06)),
        upperRightJunction.clone().add(new THREE.Vector3(0.96, 0.64, 0.02)),
      ],
      branchMat,
      24,
      8,
      0.026,
      0.008
    );
    disposables.push(upperRightTwig.geometry);
    sakuraRoot.add(upperRightTwig.mesh);

    // Upper-Left Crown Spur Twig (sprouts at u = 0.85 during Act 03 -> 04)
    const upperLeftJunction = mainBranch.curve.getPointAt(0.85);
    const upperLeftTwig = createGrowingBranch(
      [
        upperLeftJunction.clone(),
        upperLeftJunction.clone().add(new THREE.Vector3(-0.56, 0.08, -0.08)),
        upperLeftJunction.clone().add(new THREE.Vector3(-1.05, 0.26, -0.16)),
      ],
      branchMat,
      22,
      8,
      0.022,
      0.007
    );
    disposables.push(upperLeftTwig.geometry);
    sakuraRoot.add(upperLeftTwig.mesh);

    // =========================================================================
    // 2. SOFT BACKGROUND DEPTH-LAYER SAKURA BRANCH (Cinematic Depth & Fullness)
    // =========================================================================
    const bgDepthGroup = new THREE.Group();
    bgDepthGroup.position.set(-0.65, 0.42, -1.95);
    sakuraRoot.add(bgDepthGroup);

    const bgBranch = createGrowingBranch(
      [
        new THREE.Vector3(-2.6, 2.55, -0.4),
        new THREE.Vector3(-1.4, 1.65, -0.2),
        new THREE.Vector3(-0.45, 0.85, -0.1),
        new THREE.Vector3(0.35, 0.35, 0.0),
        new THREE.Vector3(1.1, 0.15, -0.1),
      ],
      bgBranchMat,
      32,
      8,
      0.048,
      0.011,
      false
    );
    disposables.push(bgBranch.geometry);
    bgDepthGroup.add(bgBranch.mesh);

    const bgBlossoms: BlossomRig[] = [
      // Soft misty upper-left depth blossom already visible from Act 01 for rich composition
      createSakuraBlossom(
        petalGeo,
        bgPetalMat,
        bgPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 0.74,
          position: bgBranch.curve
            .getPointAt(0.42)
            .add(new THREE.Vector3(0.05, -0.04, 0.08)),
          rotation: [0.16, 0.32, -0.25],
          startP: 0.0,
          fullP: 1.5,
          initialStage: 0.62,
          phase: 1.4,
          castShadow: false,
          simplifiedStamens: true,
        }
      ),
      // Second distant misty blossom unfurling as background branch extends
      createSakuraBlossom(
        petalGeo,
        bgPetalMat,
        bgPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 0.62,
          position: bgBranch.curve
            .getPointAt(0.84)
            .add(new THREE.Vector3(0.04, 0.02, 0.08)),
          rotation: [0.22, -0.28, -0.32],
          startP: 0.75,
          fullP: 2.1,
          phase: 3.1,
          castShadow: false,
          simplifiedStamens: true,
        }
      ),
    ];
    for (const b of bgBlossoms) {
      bgDepthGroup.add(b.group);
    }

    // =========================================================================
    // 3. EIGHT CLUSTERED FOREGROUND BLOSSOMS (Rich on Act 01 -> Lush Canopy by Act 04)
    // =========================================================================
    const blossoms: BlossomRig[] = [
      // 1) Hero Main Blossom — already gracefully 74% open at Act 01, reaches lush full bloom in Act 02
      createSakuraBlossom(
        petalGeo,
        outerPetalMat,
        innerPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 1.04,
          position: mainBranch.curve
            .getPointAt(0.51)
            .add(new THREE.Vector3(0.08, 0.05, 0.17)),
          rotation: [0.22, 0.4, -0.14],
          startP: 0.0,
          fullP: 0.9,
          initialStage: 0.74,
          phase: 0.0,
        }
      ),
      // 2) Hero Cluster Side Companion — nestled on midLeftTwig at Act 01 (authentic 2-flower umbel!)
      createSakuraBlossom(
        petalGeo,
        outerPetalMat,
        innerPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 0.58,
          position: midLeftTwig.curve
            .getPointAt(0.42)
            .add(new THREE.Vector3(-0.04, 0.08, 0.11)),
          rotation: [-0.06, 0.56, 0.34],
          startP: 0.0,
          fullP: 1.05,
          initialStage: 0.6,
          phase: 0.8,
        }
      ),
      // 3) Lower Side Twig Blossom — begins budding once lowerTwig extends past u = 0.86
      createSakuraBlossom(
        petalGeo,
        outerPetalMat,
        innerPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 0.58,
          position: lowerTwig.curve
            .getPointAt(0.86)
            .add(new THREE.Vector3(0.03, -0.02, 0.1)),
          rotation: [0.34, -0.22, -0.4],
          startP: 0.58,
          fullP: 1.38,
          phase: 1.5,
        }
      ),
      // 4) Mid-Left Shoot Blossom — poised half-bud at Act 01 on midLeftTwig(0.82), blooms in Act 02
      createSakuraBlossom(
        petalGeo,
        outerPetalMat,
        innerPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 0.52,
          position: midLeftTwig.curve
            .getPointAt(0.82)
            .add(new THREE.Vector3(-0.04, 0.04, 0.11)),
          rotation: [0.22, 0.52, 0.28],
          startP: 0.0,
          fullP: 1.15,
          initialStage: 0.42,
          phase: 2.3,
        }
      ),
      // 5) Upper-Right Spray Primary Blossom — blooms once upperRightTwig passes u = 0.68
      createSakuraBlossom(
        petalGeo,
        outerPetalMat,
        innerPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 0.64,
          position: upperRightTwig.curve
            .getPointAt(0.68)
            .add(new THREE.Vector3(0.03, 0.03, 0.12)),
          rotation: [0.14, 0.3, -0.28],
          startP: 1.34,
          fullP: 2.12,
          phase: 3.1,
        }
      ),
      // 6) Upper-Right Cluster Petite Blossom — pairs gracefully on upperRightTwig
      createSakuraBlossom(
        petalGeo,
        outerPetalMat,
        innerPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 0.44,
          position: upperRightTwig.curve
            .getPointAt(0.92)
            .add(new THREE.Vector3(0.06, 0.04, 0.08)),
          rotation: [0.22, -0.18, -0.52],
          startP: 1.58,
          fullP: 2.42,
          phase: 3.9,
        }
      ),
      // 7) Upper Main Arc Companion Blossom — luminous crown centerpiece in Act 03
      createSakuraBlossom(
        petalGeo,
        outerPetalMat,
        innerPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 0.72,
          position: mainBranch.curve
            .getPointAt(0.83)
            .add(new THREE.Vector3(0.02, 0.04, 0.14)),
          rotation: [-0.14, 0.48, 0.28],
          startP: 1.32,
          fullP: 2.18,
          phase: 4.5,
        }
      ),
      // 8) Upper-Left Crown Spur Blossom — completes the lush Ikebana silhouette in Act 04
      createSakuraBlossom(
        petalGeo,
        outerPetalMat,
        innerPetalMat,
        stamenStemMat,
        antherMat,
        calyxMat,
        sepalMat,
        disposables,
        {
          targetScale: 0.52,
          position: upperLeftTwig.curve
            .getPointAt(0.84)
            .add(new THREE.Vector3(-0.03, 0.04, 0.1)),
          rotation: [-0.2, 0.58, 0.46],
          startP: 1.92,
          fullP: 2.72,
          phase: 5.2,
        }
      ),
    ];

    for (const blossom of blossoms) {
      sakuraRoot.add(blossom.group);
    }

    // =========================================================================
    // 4. FIVE POISED TERMINAL ROSEBUDS (2 visible at Act 01 -> 5 at Full Canopy)
    // =========================================================================
    const closedBuds: ClosedBudRig[] = [
      // Bud 1: Poised early bud on lower twig shoulder (already peeking at Act 01!)
      createClosedBud(outerPetalMat, sepalMat, disposables, {
        position: lowerTwig.curve
          .getPointAt(0.44)
          .add(new THREE.Vector3(0.02, 0.07, 0.06)),
        rotation: [0.16, 0.2, -0.52],
        targetScale: 0.88,
        startP: 0.0,
        fullP: 0.85,
        initialStage: 0.65,
        phase: 0.5,
      }),
      // Bud 2: Poised spring bud right above the Hero node at Act 01
      createClosedBud(outerPetalMat, sepalMat, disposables, {
        position: mainBranch.curve
          .getPointAt(0.58)
          .add(new THREE.Vector3(0.1, 0.04, 0.04)),
        rotation: [0.14, 0.22, -0.48],
        targetScale: 0.82,
        startP: 0.0,
        fullP: 0.9,
        initialStage: 0.72,
        phase: 1.3,
      }),
      // Bud 3: Petite bud at mid-left shoot tip
      createClosedBud(outerPetalMat, sepalMat, disposables, {
        position: midLeftTwig.curve.getPointAt(0.96),
        rotation: [0.14, 0.25, 0.85],
        targetScale: 0.8,
        startP: 0.55,
        fullP: 1.35,
        phase: 2.2,
      }),
      // Bud 4: Upper-right spray tip bud
      createClosedBud(outerPetalMat, sepalMat, disposables, {
        position: upperRightTwig.curve.getPointAt(0.98),
        rotation: [0.12, 0.22, -0.78],
        targetScale: 0.92,
        startP: 1.55,
        fullP: 2.25,
        phase: 3.1,
      }),
      // Bud 5: Crown main branch tip bud
      createClosedBud(outerPetalMat, sepalMat, disposables, {
        position: mainBranch.curve.getPointAt(0.96),
        rotation: [0.18, 0.25, 0.64],
        targetScale: 1.0,
        startP: 2.1,
        fullP: 2.82,
        phase: 4.1,
      }),
    ];

    for (const bud of closedBuds) {
      sakuraRoot.add(bud.group);
    }

    // =========================================================================
    // 5. TENDER YOUNG CHERRY LEAVES (若叶 · 9 Botanical Bronze-Rose Leaves)
    // =========================================================================
    const leaves: LeafRig[] = [
      // 3 tender leaves peeking gracefully from behind Act 01 blossom silhouettes
      createSpringLeaf(leafGeo, leafMat, {
        position: mainBranch.curve
          .getPointAt(0.49)
          .add(new THREE.Vector3(0.44, -0.34, -0.1)),
        rotation: [0.18, 0.24, -1.18],
        targetScale: 1.25,
        startP: 0.0,
        fullP: 0.9,
        initialStage: 0.78,
        phase: 0.4,
      }),
      createSpringLeaf(leafGeo, leafMat, {
        position: mainBranch.curve
          .getPointAt(0.55)
          .add(new THREE.Vector3(-0.28, 0.38, -0.1)),
        rotation: [0.12, -0.26, 0.72],
        targetScale: 1.15,
        startP: 0.0,
        fullP: 1.0,
        initialStage: 0.72,
        phase: 1.2,
      }),
      createSpringLeaf(leafGeo, leafMat, {
        position: lowerTwig.curve
          .getPointAt(0.4)
          .add(new THREE.Vector3(0.06, -0.08, -0.04)),
        rotation: [0.22, 0.16, -2.15],
        targetScale: 1.0,
        startP: 0.0,
        fullP: 1.1,
        initialStage: 0.68,
        phase: 2.0,
      }),
      // Additional leaves sprouting along newly grown twigs (Act 02 -> Act 04)
      createSpringLeaf(leafGeo, leafMat, {
        position: lowerTwig.curve
          .getPointAt(0.76)
          .add(new THREE.Vector3(-0.02, 0.04, -0.05)),
        rotation: [0.2, 0.25, -0.82],
        targetScale: 0.85,
        startP: 0.55,
        fullP: 1.35,
        phase: 2.8,
      }),
      createSpringLeaf(leafGeo, leafMat, {
        position: midLeftTwig.curve
          .getPointAt(0.68)
          .add(new THREE.Vector3(0.02, -0.06, -0.06)),
        rotation: [0.16, -0.22, 1.85],
        targetScale: 0.82,
        startP: 0.42,
        fullP: 1.25,
        phase: 3.4,
      }),
      createSpringLeaf(leafGeo, leafMat, {
        position: upperRightTwig.curve
          .getPointAt(0.54)
          .add(new THREE.Vector3(0.04, -0.06, -0.05)),
        rotation: [0.22, 0.28, -1.22],
        targetScale: 0.88,
        startP: 1.24,
        fullP: 2.0,
        phase: 4.1,
      }),
      createSpringLeaf(leafGeo, leafMat, {
        position: mainBranch.curve
          .getPointAt(0.79)
          .add(new THREE.Vector3(-0.1, -0.04, -0.06)),
        rotation: [0.12, -0.32, 1.24],
        targetScale: 0.94,
        startP: 1.28,
        fullP: 2.08,
        phase: 4.8,
      }),
      createSpringLeaf(leafGeo, leafMat, {
        position: mainBranch.curve
          .getPointAt(0.88)
          .add(new THREE.Vector3(0.08, 0.04, -0.05)),
        rotation: [-0.14, 0.26, -0.68],
        targetScale: 0.84,
        startP: 1.65,
        fullP: 2.45,
        phase: 5.5,
      }),
      createSpringLeaf(leafGeo, leafMat, {
        position: upperLeftTwig.curve
          .getPointAt(0.66)
          .add(new THREE.Vector3(0.0, -0.05, -0.06)),
        rotation: [0.18, -0.26, 2.05],
        targetScale: 0.78,
        startP: 1.88,
        fullP: 2.65,
        phase: 6.1,
      }),
    ];

    for (const leaf of leaves) {
      sakuraRoot.add(leaf.mesh);
    }

    // =========================================================================
    // 6. DELICATE FALLING PETALS (9 Slow Petals on Act 01 -> 48 Lush Drift in Act 04)
    // =========================================================================
    const PETAL_COUNT = 48;
    const driftPetalGeo = createSakuraPetalGeometry(0.19, 0.155, 10, 12);
    disposables.push(driftPetalGeo);

    const driftPetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xfbdbe6),
      vertexColors: true,
      roughness: 0.36,
      metalness: 0.0,
      sheen: 0.85,
      sheenColor: new THREE.Color(0xffe0ec),
      transparent: true,
      opacity: 0.9,
      envMapIntensity: 0.55,
      emissive: new THREE.Color(0xea98b6),
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
    });

    const driftMesh = new THREE.InstancedMesh(
      driftPetalGeo,
      driftPetalMat,
      PETAL_COUNT
    );
    scene.add(driftMesh);

    const driftingPetals: DriftingPetalState[] = Array.from(
      { length: PETAL_COUNT },
      (_, idx) => {
        const isBackground = idx >= 30;
        return {
          x: isBackground
            ? -3.8 + Math.random() * 4.8
            : -4.6 + Math.random() * 4.2,
          y: -2.6 + Math.random() * 5.6,
          z: isBackground
            ? -2.8 + Math.random() * 0.9
            : -1.4 + Math.random() * 1.65,
          vx: 0.11 + Math.random() * 0.21,
          vy: -(0.13 + Math.random() * 0.21),
          rx: Math.random() * Math.PI * 2,
          ry: Math.random() * Math.PI * 2,
          rz: Math.random() * Math.PI * 2,
          vrx: (Math.random() - 0.5) * 0.9,
          vry: (Math.random() - 0.5) * 1.05,
          vrz: (Math.random() - 0.5) * 0.74,
          scale: isBackground
            ? 0.52 + (idx % 4) * 0.08
            : 0.56 + (idx % 5) * 0.07,
          phase: Math.random() * Math.PI * 2,
          isBackground,
        };
      }
    );

    const dummy = new THREE.Object3D();

    // Soft Floating Shimmering Light Motes (rich atmospheric depth on Act 01..04)
    const moteCount = 110;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = -4.9 + Math.random() * 5.6;
      motePositions[i * 3 + 1] = -3.0 + Math.random() * 6.0;
      motePositions[i * 3 + 2] = -3.0 + Math.random() * 3.4;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(motePositions, 3)
    );
    disposables.push(moteGeo);

    const moteMat = new THREE.PointsMaterial({
      size: 0.064,
      map: haloTexture,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(0xffe4ef),
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Subtle pointer breathing (whisper-soft parallax only — zero rotation!)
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

    // Dual Atmosphere Palettes (Velvet Night <-> Ivory Dawn)
    const nightFogColor = new THREE.Color(0x0b0d15);
    const dawnFogColor = new THREE.Color(0xf6f2ee);
    const nightHaloColor = new THREE.Color(0xc87a9c);
    const dawnHaloColor = new THREE.Color(0xeba8c0);
    const nightMoonColor = new THREE.Color(0xf4d2e0);
    const dawnMoonColor = new THREE.Color(0xf7c5d6);
    const nightBranchColor = new THREE.Color(0x2e212a);
    const dawnBranchColor = new THREE.Color(0x4b3640);
    const nightBgBranchColor = new THREE.Color(0x221924);
    const dawnBgBranchColor = new THREE.Color(0xb8a3ad);
    const nightHemiGround = new THREE.Color(0x1a1728);
    const dawnHemiGround = new THREE.Color(0xe6d6d8);

    const nightOuterTint = new THREE.Color(0xfceef3);
    const dawnOuterTint = new THREE.Color(0xefb2c6);
    const nightInnerTint = new THREE.Color(0xf7d6e3);
    const dawnInnerTint = new THREE.Color(0xe18fa9);
    const nightBgPetalTint = new THREE.Color(0xb8869a);
    const dawnBgPetalTint = new THREE.Color(0xebc1cf);
    const nightLeafTint = new THREE.Color(0xd8a8b2);
    const dawnLeafTint = new THREE.Color(0xb08a84);
    const nightDriftTint = new THREE.Color(0xfbdbe6);
    const dawnDriftTint = new THREE.Color(0xe89bb5);
    const nightStemColor = new THREE.Color(0xf0b5c7);
    const dawnStemColor = new THREE.Color(0xc46b85);
    const nightMoteColor = new THREE.Color(0xffe4ef);
    const dawnMoteColor = new THREE.Color(0xd9809f);

    let smoothProgress = progressRef.current;
    const currentLookAt = new THREE.Vector3(0.08, -0.04, 0);
    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    function updateBlossomRig(
      blossom: BlossomRig,
      p: number,
      elapsed: number
    ) {
      const rawStage = smoothstep(blossom.startP, blossom.fullP, p);
      const stage = lerp(blossom.initialStage, 1.0, rawStage);

      if (stage <= 0.008) {
        blossom.group.visible = false;
        return;
      }
      blossom.group.visible = true;

      const budAppear = smoothstep(0.0, 0.36, stage);
      const matureSwell = smoothstep(0.24, 1.0, stage);
      const curScale =
        blossom.targetScale * (0.05 + budAppear * 0.47 + matureSwell * 0.48);
      blossom.group.scale.setScalar(curScale);

      const nod = Math.sin(elapsed * 0.9 + blossom.phase) * 0.022;
      blossom.group.rotation.set(
        blossom.baseRotation[0] + nod,
        blossom.baseRotation[1] + Math.cos(elapsed * 0.75 + blossom.phase) * 0.02,
        blossom.baseRotation[2]
      );

      const unfurl = smoothstep(0.2, 1.0, stage);
      const outerAngle = lerp(1.32, 0.2, unfurl);
      const innerAngle = lerp(1.46, 0.42, unfurl);

      blossom.outerPivots.forEach((pivot, i) => {
        const flutter =
          Math.sin(elapsed * 1.1 + blossom.phase + i * 1.25) * 0.018;
        pivot.rotation.x = outerAngle + flutter;
      });

      blossom.innerPivots.forEach((pivot, i) => {
        const flutter =
          Math.cos(elapsed * 1.25 + blossom.phase + i * 1.1) * 0.015;
        pivot.rotation.x = innerAngle + flutter;
      });

      const stamenScale = lerp(0.18, 1.0, smoothstep(0.28, 0.95, stage));
      blossom.stamenGroup.scale.setScalar(stamenScale);
    }

    function animate() {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = prefersReducedMotion ? 1.5 : clock.elapsedTime;
      const isDawn = atmosphereRef.current === "dawn";

      // Smoothly transition atmosphere lighting & sakura palettes (Night <-> Dawn)
      fog.color.lerp(isDawn ? dawnFogColor : nightFogColor, 0.09);
      haloMaterial.color.lerp(isDawn ? dawnHaloColor : nightHaloColor, 0.09);
      haloMaterial.opacity +=
        ((isDawn ? 0.34 : 0.36) - haloMaterial.opacity) * 0.09;
      moonDiscMat.color.lerp(isDawn ? dawnMoonColor : nightMoonColor, 0.09);
      moonDiscMat.opacity +=
        ((isDawn ? 0.32 : 0.44) - moonDiscMat.opacity) * 0.09;

      branchMat.color.lerp(isDawn ? dawnBranchColor : nightBranchColor, 0.09);
      bgBranchMat.color.lerp(
        isDawn ? dawnBgBranchColor : nightBgBranchColor,
        0.09
      );
      bgBranchMat.opacity +=
        ((isDawn ? 0.38 : 0.52) - bgBranchMat.opacity) * 0.09;

      hemiLight.groundColor.lerp(
        isDawn ? dawnHemiGround : nightHemiGround,
        0.09
      );
      hemiLight.intensity +=
        ((isDawn ? 0.86 : 0.58) - hemiLight.intensity) * 0.09;
      keyLight.intensity +=
        ((isDawn ? 1.18 : 1.26) - keyLight.intensity) * 0.09;
      rimLight.intensity += ((isDawn ? 3.6 : 8.6) - rimLight.intensity) * 0.09;

      outerPetalMat.color.lerp(
        isDawn ? dawnOuterTint : nightOuterTint,
        0.09
      );
      innerPetalMat.color.lerp(
        isDawn ? dawnInnerTint : nightInnerTint,
        0.09
      );
      bgPetalMat.color.lerp(
        isDawn ? dawnBgPetalTint : nightBgPetalTint,
        0.09
      );
      bgPetalMat.opacity +=
        ((isDawn ? 0.42 : 0.44) - bgPetalMat.opacity) * 0.09;
      leafMat.color.lerp(isDawn ? dawnLeafTint : nightLeafTint, 0.09);
      driftPetalMat.color.lerp(
        isDawn ? dawnDriftTint : nightDriftTint,
        0.09
      );
      stamenStemMat.color.lerp(
        isDawn ? dawnStemColor : nightStemColor,
        0.09
      );
      moteMat.color.lerp(isDawn ? dawnMoteColor : nightMoteColor, 0.09);

      outerPetalMat.emissiveIntensity +=
        ((isDawn ? 0.015 : 0.075) - outerPetalMat.emissiveIntensity) * 0.09;
      innerPetalMat.emissiveIntensity +=
        ((isDawn ? 0.02 : 0.1) - innerPetalMat.emissiveIntensity) * 0.09;
      bgPetalMat.emissiveIntensity +=
        ((isDawn ? 0.01 : 0.06) - bgPetalMat.emissiveIntensity) * 0.09;
      driftPetalMat.emissiveIntensity +=
        ((isDawn ? 0.015 : 0.08) - driftPetalMat.emissiveIntensity) * 0.09;
      moteMat.opacity += ((isDawn ? 0.34 : 0.44) - moteMat.opacity) * 0.09;

      // Smoothly follow scroll progress [0, 3]
      smoothProgress += (progressRef.current - smoothProgress) * 0.09;
      const p = Math.max(0, Math.min(3, smoothProgress));
      const maturityRatio = p / 3;

      pointer.sx += (pointer.nx - pointer.sx) * 0.04;
      pointer.sy += (pointer.ny - pointer.sy) * 0.04;

      // Responsive Framing: Full Left Stage on Desktop, Upper-Centered on Portrait Mobile
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      const aspect = w / h;
      const isCompact = w < 1024;
      const isPortrait = aspect < 1;

      const rootTargetX = isCompact ? 0.08 : -1.42;
      const growthYOffset = lerp(0.1, -0.22, smoothstep(0.0, 2.5, p));
      const rootTargetY = (isPortrait ? 0.42 : 0) + growthYOffset;
      const rootTargetScale = isPortrait
        ? Math.max(0.6, Math.min(0.72, aspect * 1.42))
        : isCompact
          ? 0.76
          : 0.84;

      sakuraRoot.position.x += (rootTargetX - sakuraRoot.position.x) * 0.08;
      sakuraRoot.position.y += (rootTargetY - sakuraRoot.position.y) * 0.08;
      const nextScale =
        sakuraRoot.scale.x + (rootTargetScale - sakuraRoot.scale.x) * 0.08;
      sakuraRoot.scale.setScalar(nextScale);

      // Gentle breeze whisper only — steadfastly rooted (NO spinning!)
      sakuraRoot.rotation.set(
        Math.cos(elapsed * 0.45) * 0.014,
        Math.sin(elapsed * 0.52) * 0.02,
        Math.sin(elapsed * 0.38) * 0.012
      );

      // Steady camera with soft parallax breath & smooth vertical canopy framing
      const camLiftY = lerp(-0.08, 0.14, maturityRatio);
      desiredPos.set(
        (isCompact ? 0 : -0.22) + pointer.sx * 0.08,
        (isPortrait ? 0.16 : camLiftY) - pointer.sy * 0.06,
        6.35 + (isPortrait ? 1.65 : isCompact ? 0.85 : 0)
      );
      desiredLook.set(
        isCompact ? 0 : 0.08,
        isPortrait ? -0.34 : camLiftY * 0.45,
        0
      );
      camera.position.lerp(desiredPos, 0.08);
      currentLookAt.lerp(desiredLook, 0.08);
      camera.lookAt(currentLookAt);

      // Celestial Moon/Dawn Halo cradles the growing focal heart
      haloSprite.position.set(
        sakuraRoot.position.x - 0.16,
        sakuraRoot.position.y + lerp(-0.1, 0.38, maturityRatio),
        -2.8
      );
      const haloScale = lerp(6.6, 8.4, maturityRatio);
      haloSprite.scale.set(haloScale, haloScale, 1);

      moonDisc.position.set(
        sakuraRoot.position.x - 0.38 + pointer.sx * 0.1,
        sakuraRoot.position.y + lerp(0.58, 0.86, maturityRatio) - pointer.sy * 0.06,
        -3.6
      );

      // =======================================================================
      // GROW FOREGROUND & BACKGROUND BRANCHES ORGANICALLY WITH SCROLL (0 -> 3)
      // =======================================================================
      // Main branch starts rich at 61% on Act 01 and extends seamlessly to 100%
      mainBranch.update(lerp(0.61, 1.0, smoothstep(0.0, 2.35, p)));
      // Lower & mid-left twigs already cradle Act 01 blossoms, then elongate seamlessly
      lowerTwig.update(lerp(0.48, 1.0, smoothstep(0.0, 0.92, p)));
      midLeftTwig.update(lerp(0.86, 1.0, smoothstep(0.0, 0.9, p)));
      // Upper crown twigs sprout strictly after mainBranch reaches their nodes
      upperRightTwig.update(smoothstep(0.76, 1.72, p));
      upperLeftTwig.update(smoothstep(1.38, 2.28, p));
      // Soft background depth branch grows quietly from 52% -> 100%
      bgBranch.update(lerp(0.52, 1.0, smoothstep(0.0, 2.2, p)));

      // =======================================================================
      // GROW & UNFURL FOREGROUND + BACKGROUND BLOSSOMS
      // =======================================================================
      antherMat.emissiveIntensity =
        (isDawn ? 0.14 : 0.36) + maturityRatio * (isDawn ? 0.14 : 0.42);
      warmCoreLight.intensity = (isDawn ? 1.6 : 2.6) + maturityRatio * 1.9;

      for (const blossom of blossoms) {
        updateBlossomRig(blossom, p, elapsed);
      }
      for (const bgBlossom of bgBlossoms) {
        updateBlossomRig(bgBlossom, p, elapsed);
      }

      // =======================================================================
      // GROW TERMINAL ROSEBUDS & YOUNG SPRING LEAVES (若叶)
      // =======================================================================
      for (const bud of closedBuds) {
        const rawStage = smoothstep(bud.startP, bud.fullP, p);
        const budStage = lerp(bud.initialStage, 1.0, rawStage);
        if (budStage <= 0.01) {
          bud.group.visible = false;
          continue;
        }
        bud.group.visible = true;
        bud.group.scale.setScalar(bud.targetScale * budStage);
        bud.group.rotation.set(
          bud.baseRotation[0] + Math.sin(elapsed * 0.95 + bud.phase) * 0.02,
          bud.baseRotation[1],
          bud.baseRotation[2]
        );
      }

      for (const leaf of leaves) {
        const rawStage = smoothstep(leaf.startP, leaf.fullP, p);
        const leafStage = lerp(leaf.initialStage, 1.0, rawStage);
        if (leafStage <= 0.01) {
          leaf.mesh.visible = false;
          continue;
        }
        leaf.mesh.visible = true;
        leaf.mesh.scale.setScalar(leaf.targetScale * leafStage);
        leaf.mesh.rotation.set(
          leaf.baseRotation[0] + Math.sin(elapsed * 0.85 + leaf.phase) * 0.025,
          leaf.baseRotation[1],
          leaf.baseRotation[2] + Math.cos(elapsed * 0.72 + leaf.phase) * 0.018
        );
      }

      // =======================================================================
      // DELICATE FALLING PETALS (9 Living Petals at Act 01 -> 48 Lush Drift in Act 04)
      // =======================================================================
      const driftIntensity = lerp(0.2, 1.0, smoothstep(0.15, 2.75, p));
      const windStep = prefersReducedMotion
        ? 0
        : dt * (0.4 + driftIntensity * 0.72);

      for (let i = 0; i < PETAL_COUNT; i += 1) {
        const petal = driftingPetals[i];
        petal.x +=
          (petal.vx * (0.52 + driftIntensity * 0.65) +
            Math.sin(elapsed * 0.8 + petal.phase) * 0.14) *
          windStep;
        petal.y +=
          (petal.vy * (0.52 + driftIntensity * 0.45) +
            Math.cos(elapsed * 0.7 + petal.phase) * 0.07) *
          windStep;

        petal.rx += petal.vrx * windStep * 0.8;
        petal.ry += petal.vry * windStep * 0.85;
        petal.rz += petal.vrz * windStep * 0.7;

        const maxX = isCompact ? 2.5 : petal.isBackground ? 1.5 : 0.12;
        const minX = -4.8;
        if (petal.x > maxX || petal.y < -3.2) {
          petal.x = minX + Math.random() * (petal.isBackground ? 3.0 : 2.6);
          petal.y = 2.6 + Math.random() * 1.2;
          petal.z = petal.isBackground
            ? -2.8 + Math.random() * 0.9
            : -1.4 + Math.random() * 1.6;
        }

        const threshold = i / PETAL_COUNT;
        const reveal = smoothstep(
          threshold * 0.92,
          threshold * 0.92 + 0.14,
          driftIntensity
        );
        const rightSafeFade =
          !isCompact && !petal.isBackground
            ? clamp01((0.12 - petal.x) / 0.6)
            : 1;

        dummy.position.set(petal.x, petal.y, petal.z);
        dummy.rotation.set(petal.rx, petal.ry, petal.rz);
        dummy.scale.setScalar(petal.scale * reveal * rightSafeFade);
        dummy.updateMatrix();
        driftMesh.setMatrixAt(i, dummy.matrix);
      }
      driftMesh.instanceMatrix.needsUpdate = true;

      motes.rotation.y = elapsed * 0.015;
      motes.position.y = Math.sin(elapsed * 0.35) * 0.08;

      renderer.render(scene, camera);
    }

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);

      disposables.forEach((g) => g.dispose());
      outerPetalMat.dispose();
      innerPetalMat.dispose();
      bgPetalMat.dispose();
      bgBranchMat.dispose();
      leafMat.dispose();
      stamenStemMat.dispose();
      antherMat.dispose();
      calyxMat.dispose();
      sepalMat.dispose();
      branchMat.dispose();
      driftPetalMat.dispose();
      moteMat.dispose();
      haloMaterial.dispose();
      moonDiscMat.dispose();
      haloTexture.dispose();
      celestialTexture.dispose();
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
