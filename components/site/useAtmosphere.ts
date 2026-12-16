"use client";

import { useSiteExperience } from "@/components/site/SiteExperienceContext";

export function useAtmosphere() {
  const { atmosphere, setAtmosphere, toggleAtmosphere } = useSiteExperience();
  return {
    atmosphere,
    handleAtmosphereToggle: setAtmosphere,
    toggleAtmosphere,
  };
}
