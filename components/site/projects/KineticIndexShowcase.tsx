"use client";

import { useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/site/MagneticButton";
import type { SiteDictionary } from "@/lib/i18n";
import type { WorkItem } from "@/lib/works";

interface KineticIndexShowcaseProps {
  dict: SiteDictionary;
  works: WorkItem[];
}

/**
 * True Awwwards SOTD Editorial Filmstrip Directory:
 * - Zero rounded card box: edge-feathered full-width hairline rows over sakura
 * - Center-outward silk curtain hover wipe + subtle sibling recession
 * - Spring-damped floating 3D lens displaying a seamless vertical cinema filmstrip
 *   that glides smoothly between works via translateY (classic Dennis Snellenberg / Locomotive signature)
 * - Clean elastic accordion preview curtains on mobile
 */
export function KineticIndexShowcase({
  dict,
  works,
}: KineticIndexShowcaseProps) {
  const copy = dict.projects;
  const containerRef = useRef<HTMLDivElement>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [lastActiveIndex, setLastActiveIndex] = useState(0);
  const [mobileOpenId, setMobileOpenId] = useState<string | null>(
    works[0]?.id ?? null
  );

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawRotZ = useMotionValue(0);
  const lastXRef = useRef<number | null>(null);

  const springX = useSpring(rawX, { stiffness: 185, damping: 24, mass: 0.72 });
  const springY = useSpring(rawY, { stiffness: 185, damping: 24, mass: 0.72 });
  const springRotZ = useSpring(rawRotZ, { stiffness: 155, damping: 18 });

  function handleContainerMove(e: MouseEvent<HTMLDivElement>) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Anchor floating filmstrip lens cleanly in the middle editorial channel
    const minX = Math.max(rect.width * 0.52, 460);
    const maxX = Math.max(minX, rect.width - 285);
    const clampedX = Math.max(minX, Math.min(maxX, x + 125));
    const clampedY = Math.max(120, Math.min(rect.height - 120, y - 6));
    rawX.set(clampedX);
    rawY.set(clampedY);

    if (lastXRef.current !== null) {
      const vx = e.clientX - lastXRef.current;
      rawRotZ.set(Math.max(-6, Math.min(6, vx * 0.24)));
    }
    lastXRef.current = e.clientX;
  }

  function handleContainerLeave() {
    setHoveredId(null);
    lastXRef.current = null;
    rawRotZ.set(0);
  }

  const activeIdx = works.findIndex((w) => w.id === hoveredId);
  const reelIdx =
    activeIdx >= 0 ? activeIdx : Math.min(lastActiveIndex, Math.max(0, works.length - 1));
  const isLensOpen = activeIdx >= 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleContainerMove}
      onMouseLeave={handleContainerLeave}
      className="relative"
    >
      {/* DESKTOP FLOATING VERTICAL CINEMA FILMSTRIP LENS */}
      <motion.div
        aria-hidden="true"
        style={{
          x: springX,
          y: springY,
          rotateZ: springRotZ,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: isLensOpen ? 1 : 0,
          scale: isLensOpen ? 1 : 0.82,
        }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute top-0 left-0 z-30 hidden w-[340px] overflow-hidden rounded-[6px] border border-accent-border/80 shadow-[0_36px_95px_-22px_rgba(0,0,0,0.88)] lg:block"
      >
        <div
          className="relative aspect-[4/3] w-full overflow-hidden"
          style={{ backgroundColor: "var(--bg-stage)" }}
        >
          {/* Seamless Vertical Filmstrip Gliding Between Works */}
          <motion.div
            animate={{ y: `${-reelIdx * 100}%` }}
            transition={{ duration: 0.56, ease: [0.76, 0, 0.24, 1] }}
            className="h-full w-full will-change-transform"
          >
            {works.map((work) => (
              <div key={work.id} className="relative h-full w-full">
                <Image
                  src={work.previewImage}
                  alt={work.title}
                  fill
                  unoptimized
                  sizes="340px"
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-white/10" />
                <div className="tabular-mono absolute inset-x-3.5 bottom-3 flex items-center justify-between text-[10px] tracking-[0.16em] text-white/95">
                  <span>NO.{work.index}</span>
                  <span>{work.domain} ↗</span>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* UNBOXED ARCHITECTURAL HAIRLINE ROWS (Edge-feathered mist, zero rounded dark box!) */}
      <div className="editorial-band-veil divide-y divide-line border-y border-line">
        <AnimatePresence initial={false}>
          {works.map((work, idx) => {
            const isHovered = hoveredId === work.id;
            const isDimmed = hoveredId !== null && hoveredId !== work.id;
            const isMobileOpen = mobileOpenId === work.id;
            const primaryHref = work.url ?? work.repoUrl;

            return (
              <motion.div
                key={work.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                onMouseEnter={() => {
                  setHoveredId(work.id);
                  setLastActiveIndex(idx);
                }}
                className={`group relative px-3 transition-opacity duration-300 sm:px-6 ${
                  isDimmed ? "lg:opacity-50" : "opacity-100"
                }`}
              >
                {/* Center-outward silk curtain wipe (enhances contrast crisply over bright blossoms) */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 origin-center transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isHovered ? "scale-y-100" : "scale-y-0"
                  }`}
                  style={{ backgroundColor: "var(--bg-panel-top)" }}
                />

                {/* Crisp left accent hairline bar */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-4 left-0 w-[2px] bg-accent transition-transform duration-300 ${
                    isHovered ? "scale-y-100" : "scale-y-0"
                  }`}
                />

                <div className="relative z-10 flex flex-col gap-5 py-8 sm:py-10 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
                  {/* Left: Editorial Index + Meta + Rising Oversized Serif Title */}
                  <div className="flex min-w-0 items-baseline gap-5 sm:gap-8">
                    <span className="tabular-mono kinetic-text-glow shrink-0 text-xs tracking-[0.2em] text-accent">
                      {work.index}
                    </span>

                    <div className="min-w-0">
                      <div className="tabular-mono mb-2 flex items-center gap-2.5 text-[10px] tracking-[0.18em] text-fg-muted uppercase">
                        <span className="text-accent">{work.status}</span>
                        <span>/</span>
                        <span>{work.year}</span>
                        <span>/</span>
                        <span>{copy.filters[work.category]}</span>
                      </div>

                      {primaryHref ? (
                        <a
                          href={primaryHref}
                          target="_blank"
                          rel="noreferrer"
                          className="kinetic-text-glow font-display inline-flex items-baseline gap-3 text-3xl font-medium tracking-[-0.02em] text-fg transition-transform duration-400 ease-out group-hover:translate-x-3 group-hover:text-accent sm:text-5xl lg:text-[56px]"
                        >
                          <span>{work.title}</span>
                        </a>
                      ) : (
                        <span className="kinetic-text-glow font-display inline-block text-3xl font-medium text-fg sm:text-5xl lg:text-[56px]">
                          {work.title}
                        </span>
                      )}

                      <p className="kinetic-text-glow mt-2.5 max-w-[390px] text-xs text-fg-soft sm:text-sm">
                        {work.desc}
                      </p>
                    </div>
                  </div>

                  {/* Right: Hairline Tech Spec + Tactile Magnetic Links + Mobile Accordion */}
                  <div className="flex flex-wrap items-center justify-between gap-5 pl-9 sm:pl-14 lg:flex-col lg:items-end lg:gap-3 lg:pl-0">
                    {/* Raw slash-separated stack (Zero Pill Soup!) */}
                    <div className="tabular-mono flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] tracking-[0.14em] text-fg-muted">
                      {work.stack.map((tech, i) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-2.5"
                        >
                          {i > 0 ? (
                            <span className="text-accent/45">/</span>
                          ) : null}
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-5">
                      <button
                        type="button"
                        aria-expanded={isMobileOpen}
                        onClick={() =>
                          setMobileOpenId(isMobileOpen ? null : work.id)
                        }
                        className="tabular-mono cursor-pointer border border-line px-2.5 py-1 text-[11px] text-fg-soft transition-colors hover:border-accent-border hover:text-accent lg:hidden"
                      >
                        {isMobileOpen ? "−" : "+"}
                      </button>

                      {work.repoUrl ? (
                        <MagneticButton strength={0.18}>
                          <a
                            href={work.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`editorial-link group/src inline-flex items-center gap-1 text-xs font-medium tracking-[0.06em] transition-colors ${
                              work.url
                                ? "text-fg-soft hover:text-fg"
                                : "text-fg hover:text-accent"
                            }`}
                          >
                            <span>{copy.viewSource}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-accent transition-transform group-hover/src:translate-x-0.5 group-hover/src:-translate-y-0.5" />
                          </a>
                        </MagneticButton>
                      ) : null}

                      {work.url ? (
                        <MagneticButton strength={0.22}>
                          <a
                            href={work.url}
                            target="_blank"
                            rel="noreferrer"
                            className="group/vis inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] text-fg transition-colors hover:text-accent"
                          >
                            <span className="editorial-link">{copy.visit}</span>
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cta text-cta-fg transition-transform duration-300 group-hover/vis:scale-105 group-hover/vis:bg-cta-hover">
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/vis:translate-x-0.5 group-hover/vis:-translate-y-0.5" />
                            </span>
                          </a>
                        </MagneticButton>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* MOBILE-ONLY ELASTIC ACCORDION PREVIEW CURTAIN */}
                <AnimatePresence initial={false}>
                  {isMobileOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden lg:hidden"
                    >
                      <div className="pb-7">
                        <a
                          href={primaryHref}
                          target="_blank"
                          rel="noreferrer"
                          className="relative block aspect-[4/3] w-full overflow-hidden rounded-[6px] border border-accent-border/60 shadow-2xl"
                        >
                          <Image
                            src={work.previewImage}
                            alt={work.title}
                            fill
                            unoptimized
                            sizes="94vw"
                            className="object-cover object-top"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          <span className="tabular-mono absolute right-3.5 bottom-3 inline-flex items-center gap-1 text-[10px] tracking-[0.14em] text-white/95">
                            <span>{work.domain}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </span>
                        </a>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
