"use client";

import { useCallback, useMemo, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArtworkInspectorModal } from "@/components/site/projects/ArtworkInspectorModal";
import { EditorialListArchive } from "@/components/site/projects/EditorialListArchive";
import type { Locale, SiteDictionary } from "@/lib/i18n";
import {
  getAllPlates,
  getExhibitionCollections,
  type ExhibitionPlate,
} from "@/lib/works";

interface ProjectsArchivePageProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function ProjectsArchivePage({
  locale,
  dict,
}: ProjectsArchivePageProps) {
  const collections = useMemo(() => getExhibitionCollections(dict), [dict]);
  const plates = useMemo(() => getAllPlates(dict), [dict]);

  const [inspectedPlate, setInspectedPlate] = useState<ExhibitionPlate | null>(
    null
  );
  const [startInSandbox, setStartInSandbox] = useState(false);

  const handleInspect = useCallback(
    (plate: ExhibitionPlate, sandbox = false) => {
      setStartInSandbox(sandbox);
      setInspectedPlate(plate);
    },
    []
  );

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-bg text-ink">
      <SiteHeader locale={locale} dict={dict} activeRoute="projects" />

      <main className="flex-1">
        <EditorialListArchive
          collections={collections}
          dict={dict}
          onInspectPlate={handleInspect}
        />
      </main>

      <SiteFooter locale={locale} dict={dict} />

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
