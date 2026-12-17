import type { SiteDictionary } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export interface ExhibitionPlate {
  id:
    | "west-lake"
    | "dongqian"
    | "summer-palace"
    | "zhanqiao"
    | "christmas"
    | "dewletter";
  collectionId: "scenery" | "christmas" | "dewletter";
  collectionTitle: string;
  collectionCount: string;
  index: string;
  status: "LIVE" | "OPEN SOURCE";
  title: string;
  meta: string;
  desc: string;
  domain: string;
  year: string;
  previewImage: string;
  aspectRatio: number;
  url?: string;
  repoUrl?: string;
  stack: readonly string[];
  liveEmbeddable?: boolean;
}

export interface ExhibitionCollection {
  id: "scenery" | "christmas" | "dewletter";
  title: string;
  countLabel: string;
  actionLabel: string;
  actionHref: string;
  plates: ExhibitionPlate[];
}

export function getExhibitionCollections(
  dict: SiteDictionary
): ExhibitionCollection[] {
  const c = dict.collections;
  const sceneryUrl = SITE.works.scenery.url;
  const sceneryStack = SITE.works.scenery.stack;
  const sceneryYear = String(SITE.works.scenery.year);

  const sceneryPlates: ExhibitionPlate[] = [
    {
      id: "west-lake",
      collectionId: "scenery",
      collectionTitle: c.scenery.title,
      collectionCount: c.scenery.countLabel,
      index: "01",
      status: "LIVE",
      title: c.scenery.plates.westLake.title,
      meta: c.scenery.plates.westLake.meta,
      desc: c.scenery.plates.westLake.desc,
      domain: SITE.works.scenery.domain,
      year: sceneryYear,
      previewImage: SITE.works.scenery.covers.westLake,
      aspectRatio: 1.5,
      url: sceneryUrl,
      stack: sceneryStack,
      liveEmbeddable: true,
    },
    {
      id: "dongqian",
      collectionId: "scenery",
      collectionTitle: c.scenery.title,
      collectionCount: c.scenery.countLabel,
      index: "02",
      status: "LIVE",
      title: c.scenery.plates.dongqian.title,
      meta: c.scenery.plates.dongqian.meta,
      desc: c.scenery.plates.dongqian.desc,
      domain: SITE.works.scenery.domain,
      year: sceneryYear,
      previewImage: SITE.works.scenery.covers.dongqian,
      aspectRatio: 1.5,
      url: sceneryUrl,
      stack: sceneryStack,
      liveEmbeddable: true,
    },
    {
      id: "summer-palace",
      collectionId: "scenery",
      collectionTitle: c.scenery.title,
      collectionCount: c.scenery.countLabel,
      index: "03",
      status: "LIVE",
      title: c.scenery.plates.summerPalace.title,
      meta: c.scenery.plates.summerPalace.meta,
      desc: c.scenery.plates.summerPalace.desc,
      domain: SITE.works.scenery.domain,
      year: sceneryYear,
      previewImage: SITE.works.scenery.covers.summerPalace,
      aspectRatio: 1.5,
      url: sceneryUrl,
      stack: sceneryStack,
      liveEmbeddable: true,
    },
    {
      id: "zhanqiao",
      collectionId: "scenery",
      collectionTitle: c.scenery.title,
      collectionCount: c.scenery.countLabel,
      index: "04",
      status: "LIVE",
      title: c.scenery.plates.zhanqiao.title,
      meta: c.scenery.plates.zhanqiao.meta,
      desc: c.scenery.plates.zhanqiao.desc,
      domain: SITE.works.scenery.domain,
      year: sceneryYear,
      previewImage: SITE.works.scenery.covers.zhanqiao,
      aspectRatio: 1.5,
      url: sceneryUrl,
      stack: sceneryStack,
      liveEmbeddable: true,
    },
  ];

  const christmasPlate: ExhibitionPlate = {
    id: "christmas",
    collectionId: "christmas",
    collectionTitle: c.christmas.title,
    collectionCount: c.christmas.countLabel,
    index: "05",
    status: "LIVE",
    title: c.christmas.plate.title,
    meta: c.christmas.plate.meta,
    desc: c.christmas.plate.desc,
    domain: SITE.works.christmas.domain,
    year: String(SITE.works.christmas.year),
    previewImage: SITE.works.christmas.previewImage,
    aspectRatio: 1.48,
    url: SITE.works.christmas.url,
    repoUrl: SITE.works.christmas.repoUrl,
    stack: SITE.works.christmas.stack,
    liveEmbeddable: true,
  };

  const dewletterPlate: ExhibitionPlate = {
    id: "dewletter",
    collectionId: "dewletter",
    collectionTitle: c.dewletter.title,
    collectionCount: c.dewletter.countLabel,
    index: "06",
    status: "OPEN SOURCE",
    title: c.dewletter.plate.title,
    meta: c.dewletter.plate.meta,
    desc: c.dewletter.plate.desc,
    domain: SITE.works.dewletter.repoFullName,
    year: String(SITE.works.dewletter.year),
    previewImage: SITE.works.dewletter.previewImage,
    aspectRatio: 1.5,
    repoUrl: SITE.works.dewletter.repoUrl,
    stack: SITE.works.dewletter.stack,
  };

  return [
    {
      id: "scenery",
      title: c.scenery.title,
      countLabel: c.scenery.countLabel,
      actionLabel: c.scenery.actionLabel,
      actionHref: SITE.works.scenery.url,
      plates: sceneryPlates,
    },
    {
      id: "christmas",
      title: c.christmas.title,
      countLabel: c.christmas.countLabel,
      actionLabel: c.christmas.actionLabel,
      actionHref: SITE.works.christmas.url,
      plates: [christmasPlate],
    },
    {
      id: "dewletter",
      title: c.dewletter.title,
      countLabel: c.dewletter.countLabel,
      actionLabel: c.dewletter.actionLabel,
      actionHref: SITE.works.dewletter.repoUrl,
      plates: [dewletterPlate],
    },
  ];
}

export function getAllPlates(dict: SiteDictionary): ExhibitionPlate[] {
  return getExhibitionCollections(dict).flatMap((col) => col.plates);
}
