import type { SiteDictionary, WorkCategory } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export type WorkTheme = "scenery" | "winter" | "sakura";

export interface WorkItem {
  id: "scenery" | "christmas" | "dewletter";
  index: string;
  featured: boolean;
  category: WorkCategory;
  status: string;
  title: string;
  domain: string;
  desc: string;
  year: string;
  url?: string;
  repoUrl?: string;
  previewImage: string;
  stack: readonly string[];
  theme: WorkTheme;
  liveEmbeddable?: boolean;
}

/**
 * Single source of truth for all published works on dewletter.com.
 */
export function getAllWorks(dict: SiteDictionary): WorkItem[] {
  const copy = dict.projects.works;
  return [
    {
      id: "scenery",
      index: "01",
      featured: true,
      category: "interactive",
      status: copy.scenery.status,
      title: copy.scenery.title,
      domain: SITE.works.scenery.domain,
      desc: copy.scenery.desc,
      year: String(SITE.works.scenery.year),
      url: SITE.works.scenery.url,
      previewImage: SITE.works.scenery.previewImage,
      stack: SITE.works.scenery.stack,
      theme: "scenery",
      liveEmbeddable: true,
    },
    {
      id: "christmas",
      index: "02",
      featured: true,
      category: "interactive",
      status: copy.christmas.status,
      title: copy.christmas.title,
      domain: SITE.works.christmas.domain,
      desc: copy.christmas.desc,
      year: String(SITE.works.christmas.year),
      url: SITE.works.christmas.url,
      repoUrl: SITE.works.christmas.repoUrl,
      previewImage: SITE.works.christmas.previewImage,
      stack: SITE.works.christmas.stack,
      theme: "winter",
      liveEmbeddable: true,
    },
    {
      id: "dewletter",
      index: "03",
      featured: true,
      category: "web",
      status: copy.dewletter.status,
      title: copy.dewletter.title,
      domain: SITE.works.dewletter.repoFullName,
      desc: copy.dewletter.desc,
      year: String(SITE.works.dewletter.year),
      repoUrl: SITE.works.dewletter.repoUrl,
      previewImage: SITE.works.dewletter.previewImage,
      stack: SITE.works.dewletter.stack,
      theme: "sakura",
    },
  ];
}

export function getFeaturedWorks(dict: SiteDictionary): WorkItem[] {
  return getAllWorks(dict).filter((work) => work.featured);
}
