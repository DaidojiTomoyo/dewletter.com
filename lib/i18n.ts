export const LOCALES = ["zh", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export type SakuraAtmosphere = "night" | "dawn";

export type WorkCategory = "interactive" | "web";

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
    projectsTitle: string;
    aboutTitle: string;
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
    allWorks: string;
    viewAllCta: string;
    archiveTitle: string;
    backHome: string;
    moreOnGithub: string;
    filterAll: string;
    filters: Record<WorkCategory, string>;
    livePreview: string;
    exitLivePreview: string;
    visit: string;
    viewSource: string;
    works: {
      christmas: {
        status: string;
        title: string;
        desc: string;
      };
      dewletter: {
        status: string;
        title: string;
        desc: string;
      };
    };
  };
  about: {
    title: string;
    backHome: string;
    exploreWorks: string;
    labels: {
      name: string;
      domain: string;
      github: string;
      repo: string;
      featured: string;
      stack: string;
    };
  };
  footer: {
    navTitle: string;
    linksTitle: string;
    christmasWork: string;
    sourceRepo: string;
    backToTop: string;
    copyright: string;
  };
}

const DICTIONARIES: Record<Locale, SiteDictionary> = {
  zh: {
    meta: {
      title: "Daidoji Tomoyo — dewletter.com",
      projectsTitle: "项目 — Daidoji Tomoyo",
      aboutTitle: "关于 — Daidoji Tomoyo",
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
      primaryCta: "浏览作品",
      secondaryCta: "GitHub",
    },
    projects: {
      title: "精选作品",
      allWorks: "全部作品",
      viewAllCta: "查看全部作品",
      archiveTitle: "全部作品",
      backHome: "首页",
      moreOnGithub: "更多源码与实验见 GitHub",
      filterAll: "全部",
      filters: {
        interactive: "3D 交互",
        web: "网站 / 开源",
      },
      livePreview: "原位试玩",
      exitLivePreview: "返回预览",
      visit: "访问",
      viewSource: "源码",
      works: {
        christmas: {
          status: "LIVE",
          title: "雪夜圣诞树",
          desc: "3D 交互雪夜圣诞树，支持多场景切换、灯光飘雪与八音盒配乐。",
        },
        dewletter: {
          status: "OPEN SOURCE",
          title: "dewletter.com",
          desc: "个人官网与沉浸式樱花滚动叙事体验，完整源码开源。",
        },
      },
    },
    about: {
      title: "关于",
      backHome: "首页",
      exploreWorks: "查看全部作品",
      labels: {
        name: "名字",
        domain: "主域名",
        github: "GitHub",
        repo: "主站仓库",
        featured: "线上作品",
        stack: "技术栈",
      },
    },
    footer: {
      navTitle: "导航",
      linksTitle: "链接",
      christmasWork: "雪夜圣诞树",
      sourceRepo: "主站源码",
      backToTop: "顶部",
      copyright: "© 2026 Daidoji Tomoyo",
    },
  },
  en: {
    meta: {
      title: "Daidoji Tomoyo — dewletter.com",
      projectsTitle: "Projects — Daidoji Tomoyo",
      aboutTitle: "About — Daidoji Tomoyo",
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
      primaryCta: "Selected Works",
      secondaryCta: "GitHub",
    },
    projects: {
      title: "Selected Works",
      allWorks: "All Works",
      viewAllCta: "View All Works",
      archiveTitle: "All Projects",
      backHome: "Home",
      moreOnGithub: "More experiments on GitHub",
      filterAll: "All",
      filters: {
        interactive: "3D & Interactive",
        web: "Web & Open Source",
      },
      livePreview: "Live Preview",
      exitLivePreview: "Back to Still",
      visit: "Visit",
      viewSource: "Source",
      works: {
        christmas: {
          status: "LIVE",
          title: "Snowy Night Tree",
          desc: "Interactive 3D snowy-night Christmas tree with scenes, lights, snow, and music box.",
        },
        dewletter: {
          status: "OPEN SOURCE",
          title: "dewletter.com",
          desc: "Personal official site featuring a scroll-blooming sakura narrative, fully open source.",
        },
      },
    },
    about: {
      title: "About",
      backHome: "Home",
      exploreWorks: "View All Works",
      labels: {
        name: "Name",
        domain: "Domain",
        github: "GitHub",
        repo: "Site Repo",
        featured: "Live Work",
        stack: "Stack",
      },
    },
    footer: {
      navTitle: "Navigation",
      linksTitle: "Links",
      christmasWork: "Snowy Night Tree",
      sourceRepo: "Source",
      backToTop: "Top",
      copyright: "© 2026 Daidoji Tomoyo",
    },
  },
};

export function getDictionary(locale: Locale): SiteDictionary {
  return DICTIONARIES[locale];
}
