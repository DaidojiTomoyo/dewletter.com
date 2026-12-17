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
 * Exact shutabug List-View architecture (max-width: 64rem / 1024px):
 * Grouped by Collection -> Section header (Display title + mono count + right-aligned link)
 * -> 1px hairline rows: [23rem (368px) 0px-radius WebGL wavy sheet] [Serif title + tracked mono tag] [Display year] [-> arrow]
 */
export function EditorialListArchive({
  collections,
  onInspectPlate,
}: EditorialListArchiveProps) {
  return (
    <div className="mx-auto w-full max-w-[64rem] px-[var(--edge)] pt-[calc(var(--bar-h)+3.8rem)] pb-24">
      {collections.map((col, sIdx) => (
        <section
          key={col.id}
          className={sIdx > 0 ? "mt-12 sm:mt-14" : undefined}
        >
          {/* Collection Section Head */}
          <div className="mb-2.5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="voice-display text-[clamp(1.35rem,2.6vw,1.85rem)] leading-none text-ink">
              {col.title}
            </h2>
            <span className="voice-chrome text-dim">{col.countLabel}</span>

            <a
              href={col.actionHref}
              target="_blank"
              rel="noopener noreferrer"
              className="voice-chrome ml-auto text-ink transition-opacity hover:opacity-65"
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
                  className="group grid cursor-pointer grid-cols-[11rem_minmax(0,1fr)_auto] items-center gap-4 px-1 py-5 transition-colors hover:bg-panel sm:grid-cols-[17.5rem_minmax(0,1fr)_auto_auto] sm:gap-7 sm:py-6 md:grid-cols-[23rem_minmax(0,1fr)_auto_auto] md:gap-10"
                >
                  {/* Col 1: 23rem (368px) Sharp 0px WebGL Sheet Thumbnail */}
                  <div className="w-full">
                    <WaveSheetMedia
                      src={plate.previewImage}
                      alt={plate.title}
                      staggerIndex={stagger}
                    />
                  </div>

                  {/* Col 2: Kalice/Newsreader Editorial Serif Title + Tracked Chrome Meta */}
                  <div className="flex min-w-0 flex-col gap-1.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2">
                    <div className="voice-serif truncate text-[17px] font-normal text-ink">
                      {plate.title}
                    </div>
                    <div className="voice-chrome truncate text-dim">
                      {plate.meta}
                    </div>
                  </div>

                  {/* Col 3: Display Edition / Status */}
                  <div className="voice-display hidden text-[17.5px] text-ink sm:block">
                    {plate.year}
                  </div>

                  {/* Col 4: Minimal Mono Arrow */}
                  <div className="voice-chrome text-dim transition-all duration-200 group-hover:translate-x-1 group-hover:text-ink">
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
