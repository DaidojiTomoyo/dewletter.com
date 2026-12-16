"use client";

import { useEffect, useRef, useState } from "react";

interface CursorState {
  visible: boolean;
  hiddenByIframe: boolean;
  hoveringInteractive: boolean;
  label: string | null;
}

/**
 * Refined museum-editorial cursor (desktop fine-pointer only).
 * Always keeps a transparent hairline ring so typography underneath is NEVER
 * obscured, while floating contextual captions cleanly offset down-right.
 */
export function MagneticCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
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
      dotX += (targetX - dotX) * 0.48;
      dotY += (targetY - dotY) * 0.48;
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate3d(-50%, -50%, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate3d(-50%, -50%, 0)`;
      }
      if (badgeRef.current) {
        badgeRef.current.style.transform = `translate3d(${ringX + 18}px, ${ringY + 18}px, 0)`;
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
          opacity: show ? 1 : 0,
          transition: "opacity 180ms ease",
        }}
      >
        <div
          className="rounded-full transition-transform duration-200"
          style={{
            width: "5px",
            height: "5px",
            backgroundColor: state.hoveringInteractive
              ? "var(--accent-gold)"
              : "var(--accent)",
            transform: state.hoveringInteractive ? "scale(0.8)" : "scale(1)",
            boxShadow: "0 0 10px var(--accent)",
          }}
        />
      </div>

      {/* Transparent Hairline Orbit Ring (Never obscures underlying letters!) */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: show ? 1 : 0,
          transition: "opacity 220ms ease",
        }}
      >
        <div
          className="rounded-full border transition-all duration-300 ease-out"
          style={{
            width: state.hoveringInteractive || hasLabel ? "36px" : "24px",
            height: state.hoveringInteractive || hasLabel ? "36px" : "24px",
            borderColor:
              state.hoveringInteractive || hasLabel
                ? "var(--accent-gold-border)"
                : "var(--line-strong)",
            backgroundColor: "transparent",
          }}
        />
      </div>

      {/* Offset Museum Caption Badge for Artworks & Portals */}
      <div
        ref={badgeRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          opacity: show && hasLabel ? 1 : 0,
          transition: "opacity 200ms ease",
        }}
      >
        <span className="atelier-pill tabular-mono inline-block whitespace-nowrap rounded-full px-3 py-1 text-[9.5px] font-medium tracking-[0.16em] text-fg uppercase">
          {state.label}
        </span>
      </div>
    </div>
  );
}
