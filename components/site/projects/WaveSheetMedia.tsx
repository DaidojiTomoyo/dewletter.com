"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface WaveSheetMediaProps {
  src: string;
  alt: string;
  staggerIndex?: number;
  className?: string;
}

// Exact shutabug MotionLayer data-gl="image" vertex & fragment shader math
const SHEET_VERTEX_SHADER = /* glsl */ `
  uniform float uVelocity;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    // Half-sine paper sheet bow across horizontal span driven by scroll velocity
    p.y += sin(uv.x * 3.14159265) * uVelocity * 0.16;
    gl_Position = vec4(p, 1.0);
  }
`;

const SHEET_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uTime;
  uniform float uReveal;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uParallax;
  uniform vec2 uImageSize;
  uniform vec2 uPlaneSize;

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

  vec2 coverFit(vec2 plane, vec2 img) {
    float rs = plane.x / max(1.0, plane.y);
    float ri = img.x / max(1.0, img.y);
    return rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);
  }

  void main() {
    // Organic ink/noise reveal mask along vertical axis (outExpo reveal)
    float edge = uReveal * 1.4 - 0.2;
    float n = (noise(vUv * vec2(5.0, 3.0) + vec2(0.0, uTime * 0.35)) - 0.5) * 0.24;
    float shown = smoothstep(0.0, 0.12, edge + n - (1.0 - vUv.y));
    if (shown <= 0.001) discard;

    vec2 fit = coverFit(uPlaneSize, uImageSize);
    float zoom = mix(1.36, 1.08, uReveal) + uHover * 0.075;
    vec2 uv = (vUv - 0.5) * fit / zoom + 0.5;
    uv.y += uParallax * 0.032;

    // Vertical RGB chromatic aberration split proportional to scroll velocity
    float split = uVelocity * 0.026 + uHover * 0.0025;
    float r = texture2D(uTex, clamp(uv + vec2(0.0, split), 0.001, 0.999)).r;
    float g = texture2D(uTex, clamp(uv, 0.001, 0.999)).g;
    float b = texture2D(uTex, clamp(uv - vec2(0.0, split), 0.001, 0.999)).b;

    gl_FragColor = vec4(r, g, b, shown);
  }
`;

function outExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, t));
}

export function WaveSheetMedia({
  src,
  alt,
  staggerIndex = 0,
  className = "",
}: WaveSheetMediaProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [glReady, setGlReady] = useState(false);
  const hoverTargetRef = useRef(0);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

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

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTex: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uVelocity: { value: 0 },
      uHover: { value: 0 },
      uParallax: { value: 0 },
      uImageSize: { value: new THREE.Vector2(3, 2) },
      uPlaneSize: {
        value: new THREE.Vector2(
          Math.max(1, wrap.clientWidth),
          Math.max(1, wrap.clientHeight)
        ),
      },
    };

    const geo = new THREE.PlaneGeometry(2, 2, 24, 10);
    const mat = new THREE.ShaderMaterial({
      vertexShader: SHEET_VERTEX_SHADER,
      fragmentShader: SHEET_FRAGMENT_SHADER,
      uniforms,
      transparent: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(
      Math.max(1, wrap.clientWidth),
      Math.max(1, wrap.clientHeight)
    );
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className =
      "pointer-events-none absolute inset-0 h-full w-full";
    wrap.appendChild(renderer.domElement);

    let disposed = false;
    let loadedTex: THREE.Texture | null = null;
    let revealStartTime: number | null = null;
    let visibleInViewport = false;

    const loader = new THREE.TextureLoader();
    loader.load(
      src,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        loadedTex = tex;
        uniforms.uTex.value = tex;
        const img = tex.image as HTMLImageElement | undefined;
        if (img && img.naturalWidth && img.naturalHeight) {
          uniforms.uImageSize.value.set(img.naturalWidth, img.naturalHeight);
        }
        setGlReady(true);
      },
      undefined,
      () => setGlReady(false)
    );

    const ro = new ResizeObserver(() => {
      if (!wrap || disposed) return;
      const w = Math.max(1, wrap.clientWidth);
      const h = Math.max(1, wrap.clientHeight);
      renderer.setSize(w, h);
      uniforms.uPlaneSize.value.set(w, h);
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries[0]?.isIntersecting ?? false;
        visibleInViewport = hit;
        if (hit && revealStartTime === null) {
          revealStartTime = performance.now() + staggerIndex * 110;
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(wrap);

    let lastY = window.scrollY;
    let rawVel = 0;
    function onScroll() {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      rawVel = Math.max(-1.1, Math.min(1.1, dy * 0.022));
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    const boot = performance.now();
    let smoothVel = 0;
    let smoothHover = 0;

    function tick(now: number) {
      rafId = window.requestAnimationFrame(tick);
      if (!uniforms.uTex.value || !wrap) return;
      if (!visibleInViewport && uniforms.uReveal.value >= 1) return;

      rawVel *= 0.88;
      smoothVel += (rawVel - smoothVel) * 0.14;
      smoothHover += (hoverTargetRef.current - smoothHover) * 0.12;

      if (revealStartTime !== null) {
        const elapsedReveal = Math.max(0, (now - revealStartTime) / 900);
        uniforms.uReveal.value = outExpo(Math.min(1, elapsedReveal));
      }

      const rect = wrap.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const normCenter = ((rect.top + rect.height * 0.5) / vh - 0.5) * 2;

      uniforms.uTime.value = (now - boot) * 0.001;
      uniforms.uVelocity.value = smoothVel;
      uniforms.uHover.value = smoothHover;
      uniforms.uParallax.value = Math.max(-1, Math.min(1, normCenter));

      renderer.render(scene, camera);
    }

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      io.disconnect();
      if (loadedTex) loadedTex.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, [src, staggerIndex]);

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => {
        hoverTargetRef.current = 1;
      }}
      onMouseLeave={() => {
        hoverTargetRef.current = 0;
      }}
      className={`relative aspect-[3/2] w-full overflow-hidden bg-bg-elevated ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes="(max-width: 640px) 184px, 368px"
        className={`object-cover transition-opacity duration-300 ${
          glReady ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
