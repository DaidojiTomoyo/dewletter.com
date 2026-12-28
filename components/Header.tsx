"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useView } from "@/components/ViewContext";

export function Header() {
  const pathname = usePathname();
  const { mode, setMode, setFocus, introDone } = useView();
  const home = pathname === "/";
  const hide = home && !introDone;
  const ptr = hide ? "pointer-events-none" : "pointer-events-auto";

  return (
    <motion.header
      className="pointer-events-none fixed inset-x-0 top-0 z-40 gutter pt-5"
      initial={{ opacity: home ? 0 : 1, y: home ? -10 : 0 }}
      animate={{ opacity: hide ? 0 : 1, y: hide ? -10 : 0 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="grid grid-cols-3 items-baseline">
        <Link
          href="/"
          onClick={() => setFocus(null)}
          className={`${ptr} justify-self-start font-sans text-[15px] font-medium leading-none`}
          data-cursor=""
        >
          dewletter
        </Link>

        <nav className="t flex justify-center gap-4">
          {home &&
            (["2d", "3d"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setFocus(null);
                  setMode(m);
                }}
                className={`u ${ptr} transition-colors duration-300 ${mode === m ? "text-ink" : "text-mute hover:text-ink"}`}
                data-active={mode === m}
                data-cursor=""
              >
                {m}
              </button>
            ))}
        </nav>

        <Link
          href="/about"
          className={`t u ${ptr} justify-self-end transition-colors ${pathname === "/about" ? "" : "text-mute hover:text-ink"}`}
          data-active={pathname === "/about"}
          data-cursor=""
        >
          About
        </Link>
      </div>
    </motion.header>
  );
}
