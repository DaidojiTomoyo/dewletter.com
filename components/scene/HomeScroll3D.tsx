"use client";

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CurvedGalleryRoom3D } from "@/components/scene/CurvedGalleryRoom3D";
import { CuratorNoteCard } from "@/components/site/CuratorNoteCard";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArtworkInspectorModal } from "@/components/site/projects/ArtworkInspectorModal";
import { EditorialListArchive } from "@/components/site/projects/EditorialListArchive";
import { useSiteExperience } from "@/components/site/SiteExperienceContext";
import type { Locale, SiteDictionary } from "@/lib/i18n";
import {
  getAllPlates,
  getExhibitionCollections,
  type ExhibitionPlate,
} from "@/lib/works";

interface HomeScroll3DProps {
  locale: Locale;
  dict: SiteDictionary;
}

const GALLERY_EASE = [0.22, 1, 0.36, 1] as const;

export function HomeScroll3D({ locale, dict }: HomeScroll3DProps) {
  const { theme, homeView, setHomeView, bootReady } = useSiteExperience();
  const collections = useMemo(() => getExhibitionCollections(dict), [dict]);
  const plates = useMemo(() => getAllPlates(dict), [dict]);

  const [inspectedPlate, setInspectedPlate] = useState<ExhibitionPlate | null>(
    null
  );
  const [startInSandbox, setStartInSandbox] = useState(false);

  const handleInspectPlate = useCallback(
    (plate: ExhibitionPlate, sandbox = false) => {
      setStartInSandbox(sandbox);
      setInspectedPlate(plate);
    },
    []
  );

  return (
    <div className="relative min-h-dvh w-full bg-bg text-ink">
      <SiteHeader
        locale={locale}
        dict={dict}
        activeRoute="overview"
        showViewSwitch
      />

      <AnimatePresence mode="wait">
        {homeView === "gallery" ? (
          <motion.main
            key="view-gallery-rotunda"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: GALLERY_EASE }}
            className="relative h-dvh w-full overflow-hidden"
          >
            <CurvedGalleryRoom3D
              dict={dict}
              collections={collections}
              plates={plates}
              theme={theme}
              bootReady={bootReady}
              onOpenLiveSandbox={(p) => handleInspectPlate(p, false)}
            />

            <CuratorNoteCard
              dict={dict}
              ready={bootReady}
              onSwitchToList={() => setHomeView("list")}
            />
          </motion.main>
        ) : (
          <motion.div
            key="view-list-collections"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.34, ease: GALLERY_EASE }}
            className="flex min-h-dvh flex-col justify-between"
          >
            <main>
              <EditorialListArchive
                collections={collections}
                dict={dict}
                onInspectPlate={handleInspectPlate}
              />
            </main>
            <SiteFooter locale={locale} dict={dict} />
          </motion.div>
        )}
      </AnimatePresence>

      <ArtworkInspectorModal
        plate={inspectedPlate}
        totalPlates={plates.length}
        dict={dict}
        initialSandbox={startInSandbox}
        onClose={() => setInspectedPlate(null)}
      />
    </div>
  );
}
