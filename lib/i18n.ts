export const LOCALES = ["zh", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export type SakuraAtmosphere = "night" | "dawn";

export function isLocale(value: string): value is Locale {
  return value === "zh" || value === "en";
}

export function persistLocaleCookie(locale: Locale) {
  if (typeof document === "undefined") return;
  document.cookie = `dewletter-locale=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export type NavSectionId = "overview" | "projects" | "about";

export interface SiteDictionary {
  meta: {
    title: string;
    description: string;
  };
  topbar: {
    github: string;
    nightLabel: string;
    dawnLabel: string;
  };
  nav: Array<{
    id: NavSectionId;
    label: string;
  }>;
  overview: {
    primaryCta: string;
    secondaryCta: string;
  };
  projects: {
    title: string;
    allOnGithub: string;
    repoStatus: string;
    repoDesc: string;
    viewSource: string;
    upcomingLabel: string;
  };
  about: {
    title: string;
    labels: {
      name: string;
      domain: string;
      github: string;
      repo: string;
    };
  };
  footer: {
    navTitle: string;
    linksTitle: string;
    sourceRepo: string;
    backToTop: string;
    copyright: string;
  };
}

const DICTIONARIES: Record<Locale, SiteDictionary> = {
  zh: {
    meta: {
      title: "Daidoji Tomoyo — dewletter.com",
      description: "Daidoji Tomoyo · dewletter.com",
    },
    topbar: {
      github: "GitHub",
      nightLabel: "夜樱",
      dawnLabel: "晨樱",
    },
    nav: [
      { id: "overview", label: "首页" },
      { id: "projects", label: "项目" },
      { id: "about", label: "关于" },
    ],
    overview: {
      primaryCta: "项目",
      secondaryCta: "GitHub",
    },
    projects: {
      title: "项目",
      allOnGithub: "GitHub",
      repoStatus: "OPEN SOURCE",
      repoDesc: "dewletter.com 个人主站源码",
      viewSource: "源码",
      upcomingLabel: "待续",
    },
    about: {
      title: "关于",
      labels: {
        name: "名字",
        domain: "域名",
        github: "GitHub",
        repo: "仓库",
      },
    },
    footer: {
      navTitle: "导航",
      linksTitle: "链接",
      sourceRepo: "主站源码",
      backToTop: "顶部",
      copyright: "© 2026 Daidoji Tomoyo",
    },
  },
  en: {
    meta: {
      title: "Daidoji Tomoyo — dewletter.com",
      description: "Daidoji Tomoyo · dewletter.com",
    },
    topbar: {
      github: "GitHub",
      nightLabel: "Night",
      dawnLabel: "Dawn",
    },
    nav: [
      { id: "overview", label: "Home" },
      { id: "projects", label: "Projects" },
      { id: "about", label: "About" },
    ],
    overview: {
      primaryCta: "Projects",
      secondaryCta: "GitHub",
    },
    projects: {
      title: "Projects",
      allOnGithub: "GitHub",
      repoStatus: "OPEN SOURCE",
      repoDesc: "Source code for dewletter.com",
      viewSource: "Source",
      upcomingLabel: "Soon",
    },
    about: {
      title: "About",
      labels: {
        name: "Name",
        domain: "Domain",
        github: "GitHub",
        repo: "Repo",
      },
    },
    footer: {
      navTitle: "Navigation",
      linksTitle: "Links",
      sourceRepo: "Source",
      backToTop: "Top",
      copyright: "© 2026 Daidoji Tomoyo",
    },
  },
};

export function getDictionary(locale: Locale): SiteDictionary {
  return DICTIONARIES[locale];
}
