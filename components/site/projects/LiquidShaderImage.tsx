"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";

import type { WorkTheme } from "@/lib/works";

interface LiquidShaderImageProps {
  src: string;
  alt: string;
  sizes?: string;
  tint?: WorkTheme;
  className?: string;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uScrollVel;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Subtle cinema film-plane bow proportional to page scroll velocity
    float curve = sin(uv.x * 3.14159265) * uScrollVel * 0.022;
    pos.y += curve;
    pos.z += sin(uv.x * 3.14159265) * sin(uv.y * 3.14159265) * uHover * 0.028;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uMouse;
  uniform vec2 uMouseVel;
  uniform float uHover;
  uniform float uTime;
  uniform float uScrollVel;
  uniform float uPlaneAspect;
  uniform float uImageAspect;
  uniform vec3 uTint;

  varying vec2 vUv;

  // Pixel-accurate match for CSS object-cover object-top
  vec2 coverUvTop(vec2 uv, float planeAspect, float imageAspect) {
    vec2 res = uv;
    if (planeAspect > imageAspect) {
      float scale = imageAspect / planeAspect;
      res.y = 1.0 - (1.0 - uv.y) * scale;
    } else {
      float scale = planeAspect / imageAspect;
      res.x = (uv.x - 0.5) * scale + 0.5;
    }
    return res;
  }

  void main() {
    // Gentle hover zoom anchored slightly above center
    vec2 zoomAnchor = vec2(0.5, 0.58);
    vec2 baseUv = mix(vUv, (vUv - zoomAnchor) / 1.045 + zoomAnchor, uHover);

    // Aspect-corrected vector from pointer
    vec2 delta = (vUv - uMouse) * vec2(uPlaneAspect, 1.0);
    float dist = length(delta);

    // Smooth silk ripple & pointer drag inside a Gaussian falloff aura
    float aura = exp(-dist * dist * 10.5) * uHover;
    vec2 dir = delta / max(dist, 0.0001);

    float wave = sin(dist * 26.0 - uTime * 3.8) * 0.0075 * aura;
    vec2 drag = -uMouseVel * 0.036 * aura;
    vec2 scrollWarp = vec2(0.0, sin(vUv.x * 3.14159265) * uScrollVel * 0.008);
    vec2 disp = dir * wave + drag + scrollWarp;

    // Subtle luxury RGB chromatic aberration driven by pointer & scroll velocity
    float speed = length(uMouseVel);
    vec2 rgbShift =
      (uMouseVel * 0.019 + dir * (0.0024 + speed * 0.006)) * aura +
      vec2(0.0, uScrollVel * 0.0024);

    vec2 uvR = clamp(coverUvTop(baseUv + disp + rgbShift, uPlaneAspect, uImageAspect), 0.002, 0.998);
    vec2 uvG = clamp(coverUvTop(baseUv + disp, uPlaneAspect, uImageAspect), 0.002, 0.998);
    vec2 uvB = clamp(coverUvTop(baseUv + disp - rgbShift, uPlaneAspect, uImageAspect), 0.002, 0.998);

    float r = texture2D(uTexture, uvR).r;
    float g = texture2D(uTexture, uvG).g;
    float b = texture2D(uTexture, uvB).b;

    vec3 color = vec3(r, g, b);

    // Whisper-soft liquid glass specular highlight tracing the pointer
    float sheen = exp(-dist * dist * 6.5) * uHover * (0.075 + min(speed * 0.14, 0.08));
    color += uTint * sheen;

    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * True WebGL GLSL liquid-ripple + RGB chromatic aberration image plate.
 * Renders the crisp Next.js `<Image>` underneath for immediate LCP & mobile
 * battery efficiency, then layers an interactive Three.js shader canvas on
 * desktop fine-pointer viewports (auto-paused when scrolled off-screen).
 */
export function LiquidShaderImage({
  src,
  alt,
  sizes = "(min-width: 1024px) 620px, 94vw",
  tint = "sakura",
  className = "",
}: LiquidShaderImageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shaderReady, setShaderReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!finePointer || reducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -1, 1);

    const tintColor =
      tint === "winter"
        ? new THREE.Color(0xffe1a8)
        : tint === "scenery"
          ? new THREE.Color(0x9ee0ce)
          : new THREE.Color(0xf7cadb);

    const uniforms = {
      uTexture: { value: null as THREE.Texture | null },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseVel: { value: new THREE.Vector2(0, 0) },
      uHover: { value: 0 },
      uTime: { value: 0 },
      uScrollVel: { value: 0 },
      uPlaneAspect: { value: 1.333 },
      uImageAspect: { value: 1.333 },
      uTint: { value: tintColor },
    };

    const geometry = new THREE.PlaneGeometry(1, 1, 28, 28);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let disposed = false;
    let isVisible = true;
    let textureLoaded = false;
    let rafId = 0;

    let targetHover = 0;
    let curHover = 0;
    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const curMouse = new THREE.Vector2(0.5, 0.5);
    const prevMouse = new THREE.Vector2(0.5, 0.5);
    const smoothVel = new THREE.Vector2(0, 0);

    let lastScrollY = window.scrollY;
    let smoothScrollVel = 0;

    const loader = new THREE.TextureLoader();
    loader.load(
      src,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        // Raw ShaderMaterial writes directly to sRGB canvas -> NoColorSpace preserves exact 1:1 color
        tex.colorSpace = THREE.NoColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;

        const img = tex.image as HTMLImageElement | undefined;
        if (img && img.naturalWidth && img.naturalHeight) {
          uniforms.uImageAspect.value = img.naturalWidth / img.naturalHeight;
        }
        uniforms.uTexture.value = tex;
        textureLoaded = true;
        setShaderReady(true);
      },
      undefined,
      () => {
        // Fallback silently to crisp Next.js <Image> underneath
      }
    );

    function resize() {
      if (!host) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      uniforms.uPlaneAspect.value = w / h;
    }
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "160px 0px" }
    );
    io.observe(host);

    function handleMove(e: PointerEvent) {
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
      targetMouse.set(
        Math.max(0, Math.min(1, nx)),
        Math.max(0, Math.min(1, ny))
      );
      targetHover = 1;
    }

    function handleLeave() {
      targetHover = 0;
    }

    host.addEventListener("pointermove", handleMove, { passive: true });
    host.addEventListener("pointerenter", handleMove, { passive: true });
    host.addEventListener("pointerleave", handleLeave, { passive: true });

    let prevTime = performance.now();

    function render(now: number) {
      rafId = window.requestAnimationFrame(render);
      if (!isVisible || !textureLoaded) {
        prevTime = now;
        lastScrollY = window.scrollY;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      uniforms.uTime.value += dt;

      curHover += (targetHover - curHover) * Math.min(1, dt * 7.5);
      uniforms.uHover.value = curHover;

      prevMouse.copy(curMouse);
      curMouse.lerp(targetMouse, Math.min(1, dt * 11));
      uniforms.uMouse.value.copy(curMouse);

      const vx = (curMouse.x - prevMouse.x) / dt;
      const vy = (curMouse.y - prevMouse.y) / dt;
      smoothVel.x += (Math.max(-2.4, Math.min(2.4, vx)) - smoothVel.x) * Math.min(1, dt * 9);
      smoothVel.y += (Math.max(-2.4, Math.min(2.4, vy)) - smoothVel.y) * Math.min(1, dt * 9);
      uniforms.uMouseVel.value.copy(smoothVel);

      const curScrollY = window.scrollY;
      const rawScrollV = (curScrollY - lastScrollY) / Math.max(dt * 1000, 1);
      lastScrollY = curScrollY;
      smoothScrollVel +=
        (Math.max(-1.6, Math.min(1.6, rawScrollV * 0.42)) - smoothScrollVel) *
        Math.min(1, dt * 10);
      uniforms.uScrollVel.value = smoothScrollVel;

      renderer.render(scene, camera);
    }

    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", handleMove);
      host.removeEventListener("pointerenter", handleMove);
      host.removeEventListener("pointerleave", handleLeave);
      const tex = uniforms.uTexture.value;
      if (tex) tex.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [src, tint]);

  return (
    <div ref={hostRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes={sizes}
        className="object-cover object-top"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500"
        style={{ opacity: shaderReady ? 1 : 0 }}
      />
    </div>
  );
}
