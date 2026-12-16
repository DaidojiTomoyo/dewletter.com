"use client";

import { useEffect, useRef, useState } from "react";

interface CursorState {
  visible: boolean;
  hiddenByIframe: boolean;
  hoveringInteractive: boolean;
  label: string | null;
}

/**
 * Custom Awwwards editorial magnetic cursor (desktop fine-pointer only).
 * Uses zero-rerender requestAnimationFrame spring/lerp physics on fixed
 * GPU-composited transforms, morphing seamlessly into a luminous circular lens
 * with contextual labels ("VISIT ↗", "PLAY", "ARCHIVE →") over interactive works.
 */
export function MagneticCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<CursorState>({
    visible: false,
    hiddenByIframe: false,
    hoveringInteractive: false,
    label: null,
  });

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!finePointer || reducedMotion) return;

    const enableId = window.requestAnimationFrame(() => setEnabled(true));

    let targetX = -200;
    let targetY = -200;
    let dotX = -200;
    let dotY = -200;
    let ringX = -200;
    let ringY = -200;
    let hasMoved = false;
    let rafId = 0;

    function resolveTarget(target: EventTarget | null) {
      if (!(target instanceof Element)) {
        setState((prev) =>
          prev.label || prev.hoveringInteractive || prev.hiddenByIframe
            ? {
                visible: hasMoved,
                hiddenByIframe: false,
                hoveringInteractive: false,
                label: null,
              }
            : prev
        );
        return;
      }

      const hideEl = target.closest('[data-cursor="hide"], iframe');
      if (hideEl) {
        setState((prev) =>
          prev.hiddenByIframe
            ? prev
            : {
                visible: true,
                hiddenByIframe: true,
                hoveringInteractive: false,
                label: null,
              }
        );
        return;
      }

      const labelEl = target.closest("[data-cursor-label]");
      const label = labelEl?.getAttribute("data-cursor-label") ?? null;

      const interactiveEl = target.closest(
        'a, button, [role="button"], [role="tab"], [data-cursor="link"]'
      );
      const hoveringInteractive = Boolean(interactiveEl);

      setState((prev) => {
        if (
          prev.visible === true &&
          prev.hiddenByIframe === false &&
          prev.hoveringInteractive === hoveringInteractive &&
          prev.label === label
        ) {
          return prev;
        }
        return {
          visible: true,
          hiddenByIframe: false,
          hoveringInteractive,
          label,
        };
      });
    }

    function handleMove(e: PointerEvent) {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasMoved) {
        hasMoved = true;
        dotX = targetX;
        dotY = targetY;
        ringX = targetX;
        ringY = targetY;
      }
      resolveTarget(e.target);
    }

    function handleLeave() {
      setState((prev) => ({
        ...prev,
        visible: false,
        label: null,
        hoveringInteractive: false,
      }));
    }

    function tick() {
      dotX += (targetX - dotX) * 0.42;
      dotY += (targetY - dotY) * 0.42;
      ringX += (targetX - ringX) * 0.14;
      ringY += (targetY - ringY) * 0.14;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate3d(-50%, -50%, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate3d(-50%, -50%, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(enableId);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  if (!enabled) return null;

  const show = state.visible && !state.hiddenByIframe;
  const hasLabel = Boolean(state.label);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] hidden lg:block"
    >
      {/* Crisp Precision Center Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: show && !hasLabel ? 1 : 0,
          transition: "opacity 180ms ease",
        }}
      >
        <div
          className="rounded-full bg-accent transition-transform duration-200"
          style={{
            width: "6px",
            height: "6px",
            transform: state.hoveringInteractive ? "scale(0.5)" : "scale(1)",
            boxShadow: "0 0 12px var(--accent)",
          }}
        />
      </div>

      {/* Trailing Editorial Ring -> Morphs into Luminous Label Lens */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: show ? 1 : 0,
          transition: "opacity 220ms ease",
        }}
      >
        <div
          className="flex items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ease-out"
          style={{
            width: hasLabel
              ? "82px"
              : state.hoveringInteractive
                ? "44px"
                : "32px",
            height: hasLabel
              ? "82px"
              : state.hoveringInteractive
                ? "44px"
                : "32px",
            borderColor: hasLabel
              ? "var(--accent-border)"
              : state.hoveringInteractive
                ? "var(--accent)"
                : "var(--line-strong)",
            backgroundColor: hasLabel
              ? "var(--bg-panel-top)"
              : state.hoveringInteractive
                ? "var(--accent-soft)"
                : "transparent",
            boxShadow: hasLabel
              ? "0 16px 40px -12px rgba(0, 0, 0, 0.55)"
              : "none",
          }}
        >
          <span
            className="tabular-mono px-1 text-center text-[9.5px] font-medium tracking-[0.16em] text-fg uppercase transition-opacity duration-200"
            style={{ opacity: hasLabel ? 1 : 0 }}
          >
            {state.label}
          </span>
        </div>
      </div>
    </div>
  );
}
