"use client";

import { useEffect, useState } from "react";

const GLYPHS = "░▒▓/\\|<>+*·—01";

/** Text that decodes itself from noise, one character at a time. */
export function Scramble({ text, className }: { text: string; className?: string }) {
  const [out, setOut] = useState(text.replace(/./g, " "));

  useEffect(() => {
    const chars = text.split("");
    const start = performance.now();
    const per = 45; // ms per revealed character
    let raf = 0;
    const tick = (now: number) => {
      const revealed = Math.floor((now - start) / per);
      setOut(
        chars
          .map((c, i) => {
            if (c === " " || i < revealed) return c;
            if (i > revealed + 6) return " ";
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("")
      );
      if (revealed < chars.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  return (
    <span className={className} aria-label={text}>
      {out}
    </span>
  );
}
