"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { GalleryTheme } from "@/lib/i18n";

interface InfoSculpture3DProps {
  theme: GalleryTheme;
}

// ============================================================================
// EXACT SHUTABUG /INFO CRIMSON TOON + BOTTOM ALPHA CARVE GLSL SHADER
// ============================================================================
const SCULPTURE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vEyeDir;
  varying float vUp;
  varying float vRadial;

  void main() {
    vUp = position.y;
    vRadial = length(position.xz);

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vEyeDir = normalize(-mvPos.xyz);

    gl_Position = projectionMatrix * mvPos;
  }
`;

const SCULPTURE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uNear;
  uniform vec3 uFar;
  uniform vec2 uTerm;
  uniform float uRim;
  uniform float uOpacity;

  varying vec3 vNormalView;
  varying vec3 vEyeDir;
  varying float vUp;
  varying float vRadial;

  // Procedural bottom alpha carve fading base seamlessly into #000000 / #f2f2f0
  float carveMask(float up, float r) {
    float bottomFade = smoothstep(-1.18, -0.32, up);
    float shoulderCarve = 1.0 - smoothstep(-0.22, -0.78, up) * smoothstep(0.42, 0.92, r);
    return clamp(bottomFade * shoulderCarve, 0.0, 1.0);
  }

  void main() {
    float alpha = carveMask(vUp, vRadial) * uOpacity;
    if (alpha <= 0.004) discard;

    vec3 n = normalize(vNormalView);
    vec3 v = normalize(vEyeDir);
    vec3 lightDir = normalize(vec3(0.78, 0.40, 0.48));

    float lit = smoothstep(uTerm.x, uTerm.y, dot(n, lightDir));
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0) * uRim;

    vec3 col = mix(uFar, uNear, clamp(lit + fresnel, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

const INK_VERTEX_SHADER = /* glsl */ `
  varying float vUp;
  varying float vRadial;

  void main() {
    vUp = position.y;
    vRadial = length(position.xz);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    // Slight depth bias toward viewer so ink lines sit cleanly atop carved facets
    mvPos.z += 0.015;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const INK_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uInkColor;
  uniform float uOpacity;

  varying float vUp;
  varying float vRadial;

  float carveMask(float up, float r) {
    float bottomFade = smoothstep(-1.18, -0.32, up);
    float shoulderCarve = 1.0 - smoothstep(-0.22, -0.78, up) * smoothstep(0.42, 0.92, r);
    return clamp(bottomFade * shoulderCarve, 0.0, 1.0);
  }

  void main() {
    float alpha = carveMask(vUp, vRadial) * uOpacity * 0.82;
    if (alpha <= 0.004) discard;
    gl_FragColor = vec4(uInkColor, alpha);
  }
`;

/**
 * Build a chiseled classical-modernist portrait bust / architectural monument geometry
 * with crisp planar facets so the crimson toon lighting and black ink linework read like a woodcut/linocut bust!
 */
function createChiseledBustGeometry(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.96, 4);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Sculpt vertical classical bust proportions: crowned head, defined cheekbones/brow, tapered neck & shoulders
    y *= 1.32;

    if (y > 0.15) {
      // Cranium & sculpted crown ridges
      const crown = Math.sin(x * 7.5 + z * 6.0) * 0.055 + Math.cos(y * 9.0 - x * 5.0) * 0.04;
      const taper = 0.82 + 0.14 * Math.sin(y * 1.8);
      x = x * taper + crown * Math.sign(x || 1);
      z = z * (taper * 0.94) + crown * 0.6;
    } else if (y > -0.42) {
      // Tapered jaw & neck column
      const neck = 0.56 + (y + 0.42) * 0.46;
      x *= neck;
      z *= neck * 0.88;
    } else {
      // Flared classical bust shoulders (which fade into darkness via carveMask!)
      const shoulder = 0.58 + Math.min(0.68, (-y - 0.42) * 0.95);
      x *= shoulder * 1.25;
      z *= shoulder * 0.72;
    }

    // Subtle chiseled planar facets across the entire form
    const chisel =
      Math.round((Math.sin(x * 5.2) + Math.cos(y * 4.6 + z * 5.0)) * 3.0) *
      0.014;
    pos.setXYZ(i, x + chisel, y, z + chisel);
  }

  // Convert to non-indexed flat-faceted geometry for razor-sharp woodcut light planes & ink strokes
  const flat = geo.toNonIndexed();
  geo.dispose();
  flat.computeVertexNormals();
  return flat;
}

export function InfoSculpture3D({ theme }: InfoSculpture3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<GalleryTheme>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const scene = new THREE.Scene();

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const baseFrustumH = 2.65;
    const minFrustumW = 2.28;
    const initFrustumH = Math.max(baseFrustumH, minFrustumW / Math.max(0.2, aspect));
    const camera = new THREE.OrthographicCamera(
      (-initFrustumH * aspect) / 2,
      (initFrustumH * aspect) / 2,
      initFrustumH / 2,
      -initFrustumH / 2,
      0.01,
      20
    );
    camera.position.set(0, -0.04, 5);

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
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    wrap.appendChild(renderer.domElement);

    const isLightInit = themeRef.current === "light";

    const bustGeo = createChiseledBustGeometry();
    const bustUniforms = {
      uNear: {
        value: new THREE.Color(isLightInit ? 0xd8d8d5 : 0xb0223a),
      },
      uFar: {
        value: new THREE.Color(isLightInit ? 0x3d3d3b : 0x000000),
      },
      uTerm: {
        value: new THREE.Vector2(
          isLightInit ? -0.5 : -0.12,
          isLightInit ? 0.95 : 0.86
        ),
      },
      uRim: { value: isLightInit ? 0.06 : 0.18 },
      uOpacity: { value: 1.0 },
    };

    const bustMat = new THREE.ShaderMaterial({
      vertexShader: SCULPTURE_VERTEX_SHADER,
      fragmentShader: SCULPTURE_FRAGMENT_SHADER,
      uniforms: bustUniforms,
      transparent: true,
    });

    const group = new THREE.Group();
    group.position.y = -0.05;
    scene.add(group);

    const bustMesh = new THREE.Mesh(bustGeo, bustMat);
    group.add(bustMesh);

    // Engraved ink contour lines across chiseled creases
    const edgesGeo = new THREE.EdgesGeometry(bustGeo, 11);
    const inkUniforms = {
      uInkColor: {
        value: new THREE.Color(isLightInit ? 0x111110 : 0x000000),
      },
      uOpacity: { value: 1.0 },
    };
    const inkMat = new THREE.ShaderMaterial({
      vertexShader: INK_VERTEX_SHADER,
      fragmentShader: INK_FRAGMENT_SHADER,
      uniforms: inkUniforms,
      transparent: true,
    });
    const inkLines = new THREE.LineSegments(edgesGeo, inkMat);
    group.add(inkLines);

    let scrollT = 0;
    function onScroll() {
      const heroSpan = Math.max(1, window.innerHeight * 1.55);
      scrollT = Math.max(0, Math.min(1, window.scrollY / heroSpan));
    }
    onScroll();

    function onResize() {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const a = w / h;
      const effH = Math.max(baseFrustumH, minFrustumW / Math.max(0.2, a));
      camera.left = (-effH * a) / 2;
      camera.right = (effH * a) / 2;
      camera.top = effH / 2;
      camera.bottom = -effH / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    const start = performance.now();
    let smoothT = 0;
    const targetNear = new THREE.Color();
    const targetFar = new THREE.Color();
    const targetInk = new THREE.Color();

    function tick(now: number) {
      rafId = window.requestAnimationFrame(tick);
      const elapsed = (now - start) * 0.001;

      smoothT += (scrollT - smoothT) * 0.08;

      const isLight = themeRef.current === "light";
      targetNear.setHex(isLight ? 0xd8d8d5 : 0xb0223a);
      targetFar.setHex(isLight ? 0x3d3d3b : 0x000000);
      targetInk.setHex(isLight ? 0x111110 : 0x000000);

      bustUniforms.uNear.value.lerp(targetNear, 0.08);
      bustUniforms.uFar.value.lerp(targetFar, 0.08);
      inkUniforms.uInkColor.value.lerp(targetInk, 0.08);
      bustUniforms.uTerm.value.set(
        isLight ? -0.5 : -0.12,
        isLight ? 0.95 : 0.86
      );
      bustUniforms.uRim.value = isLight ? 0.06 : 0.18;

      // Exact shutabug scroll rotation (-18° -> +62°) & opacity dim (clamp(0.2, 1 - (t - 0.45)*1.7, 1))
      const deg = -18 + 80 * Math.min(1, smoothT / 0.62);
      group.rotation.y =
        (deg * Math.PI) / 180 + Math.sin(elapsed * 0.45) * 0.035;
      group.position.x = 0.04 * smoothT;

      const stageOpacity = Math.max(
        0.18,
        Math.min(1, 1 - (smoothT - 0.45) * 1.7)
      );
      bustUniforms.uOpacity.value = stageOpacity;
      inkUniforms.uOpacity.value = stageOpacity;

      renderer.render(scene, camera);
    }

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      bustGeo.dispose();
      bustMat.dispose();
      edgesGeo.dispose();
      inkMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
