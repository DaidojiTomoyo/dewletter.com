"use client";

import { useRef, type ReactNode } from "react";

interface SakuraGlassCardProps {
  children: ReactNode;
  className?: string;
}

export function SakuraGlassCard({
  children,
  className = "",
}: SakuraGlassCardProps) {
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
      className={`group/sakura sakura-panel pointer-events-auto overflow-hidden rounded-[26px] ${className}`}
    >
      {/* Subtle Rose-Pearl Silk Hover Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/sakura:opacity-100"
        style={{
          background:
            "radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), var(--sheen-glow), transparent 65%)",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
