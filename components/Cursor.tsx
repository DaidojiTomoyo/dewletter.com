"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Small dot; becomes a labelled disc over [data-cursor="Label"]. */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [on, setOn] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset after navigation
    setLabel(null);
  }, [pathname]);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fine pointers only
    setOn(true);
    document.documentElement.classList.add("has-cursor");
    const p = { x: -100, y: -100 };
    const c = { x: -100, y: -100 };
    let raf = 0;
    const move = (e: PointerEvent) => {
      if (c.x < -50) {
        c.x = e.clientX;
        c.y = e.clientY;
      }
      p.x = e.clientX;
      p.y = e.clientY;
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
      setLabel(t ? (t.dataset.cursor ?? "") : null);
    };
    const tick = () => {
      c.x += (p.x - c.x) * 0.22;
      c.y += (p.y - c.y) * 0.22;
      if (el.current) el.current.style.transform = `translate3d(${c.x}px,${c.y}px,0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (!on) return null;
  const size = label ? 64 : label === "" ? 28 : 8;

  return (
    <div ref={el} aria-hidden className="dot-cursor pointer-events-none fixed left-0 top-0 z-[100] mix-blend-difference">
      <div
        className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black transition-[width,height] duration-500 ease-[var(--ease-out)]"
        style={{ width: size, height: size }}
      >
        <span className="t text-[10px] transition-opacity duration-300" style={{ opacity: label ? 1 : 0 }}>
          {label}
        </span>
      </div>
    </div>
  );
}
