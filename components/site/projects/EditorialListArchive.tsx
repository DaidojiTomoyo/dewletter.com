"use client";

import { WaveSheetMedia } from "@/components/site/projects/WaveSheetMedia";
import type { SiteDictionary } from "@/lib/i18n";
import type { ExhibitionCollection, ExhibitionPlate } from "@/lib/works";

interface EditorialListArchiveProps {
  collections: ExhibitionCollection[];
  dict: SiteDictionary;
  onInspectPlate: (plate: ExhibitionPlate, startSandbox?: boolean) => void;
}

/**
 * Shutabug List-View architecture (max-width: 64rem / 1024px):
 * - On mobile (<640px): Full-bleed 0px WebGL wavy sheet above full untruncated title + meta + arrow (zero 5-char truncation!)
 * - On sm/md+: Classic 4-column horizontal monograph row [17.5rem/23rem sheet] [title + meta] [year] [->]
 */
export function EditorialListArchive({
  collections,
  onInspectPlate,
}: EditorialListArchiveProps) {
  return (
    <div className="mx-auto w-full max-w-[64rem] px-[var(--edge)] pt-[calc(var(--bar-h)+4.1rem)] pb-24">
      {collections.map((col, sIdx) => (
        <section
          key={col.id}
          className={sIdx > 0 ? "mt-12 sm:mt-14" : undefined}
        >
          {/* Collection Section Head */}
          <div className="mb-3 flex flex-col gap-1.5 sm:mb-2.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="voice-display text-[clamp(1.4rem,2.6vw,1.85rem)] leading-none text-ink">
                {col.title}
              </h2>
              <span className="voice-chrome text-dim">{col.countLabel}</span>
            </div>

            <a
              href={col.actionHref}
              target="_blank"
              rel="noopener noreferrer"
              className="voice-chrome inline-flex min-h-9 w-fit items-center text-ink transition-opacity hover:opacity-65 sm:ml-auto"
            >
              {col.actionLabel}
            </a>
          </div>

          {/* 1px Hairline Rows */}
          <div className="divide-y divide-line border-y border-line">
            {col.plates.map((plate, pIdx) => {
              const stagger = (sIdx + pIdx) % 4;

              return (
                <div
                  key={plate.id}
                  onClick={() => onInspectPlate(plate, false)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onInspectPlate(plate, false);
                    }
                  }}
                  className="group grid cursor-pointer grid-cols-1 gap-3.5 py-6 transition-colors hover:bg-panel sm:grid-cols-[17.5rem_minmax(0,1fr)_auto_auto] sm:items-center sm:gap-7 sm:px-1 md:grid-cols-[23rem_minmax(0,1fr)_auto_auto] md:gap-10"
                >
                  {/* Col 1: Sharp 0px WebGL Sheet Thumbnail (full-bleed on mobile, 23rem on desktop) */}
                  <div className="w-full">
                    <WaveSheetMedia
                      src={plate.previewImage}
                      alt={plate.title}
                      staggerIndex={stagger}
                    />
                  </div>

                  {/* Col 2: Editorial Serif Title + Tracked Chrome Meta (untruncated on mobile!) */}
                  <div className="flex min-w-0 flex-col gap-1.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:group-hover:translate-x-2">
                    <div className="flex items-start justify-between gap-3 sm:block">
                      <div className="voice-serif text-[17px] leading-snug font-normal text-ink sm:truncate">
                        {plate.title}
                      </div>
                      <span className="voice-chrome shrink-0 pt-1 text-dim sm:hidden">
                        {plate.year} →
                      </span>
                    </div>
                    <div className="voice-chrome text-dim sm:truncate">
                      {plate.meta}
                    </div>
                  </div>

                  {/* Col 3: Display Edition / Year (sm+) */}
                  <div className="voice-display hidden text-[17.5px] text-ink sm:block">
                    {plate.year}
                  </div>

                  {/* Col 4: Minimal Mono Arrow (sm+) */}
                  <div className="voice-chrome hidden text-dim transition-all duration-200 group-hover:translate-x-1 group-hover:text-ink sm:block">
                    →
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
