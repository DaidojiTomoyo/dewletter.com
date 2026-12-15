"use client";

import { useRef, type ReactNode } from "react";

interface ChromeGlassCardProps {
  children: ReactNode;
  className?: string;
}

export function ChromeGlassCard({
  children,
  className = "",
}: ChromeGlassCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      data-hud-interactive
      onPointerMove={handlePointerMove}
      className={`group/chrome glass-panel pointer-events-auto overflow-hidden rounded-[26px] ${className}`}
    >
      {/* Subtle Pointer-Following Platinum Sheen echoing the 3D Chrome Core */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/chrome:opacity-100"
        style={{
          background:
            "radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(204, 224, 250, 0.095), transparent 65%)",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
