export const LOCALES = ["zh", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export type SakuraAtmosphere = "night" | "dawn";

export type WorkCategory = "interactive" | "web";

export type NavSectionId = "overview" | "projects" | "about";

export function isLocale(value: string | undefined): value is Locale {
  return value === "zh" || value === "en";
}

export function persistLocaleCookie(locale: Locale) {
  if (typeof document === "undefined") return;
  document.cookie = `dewletter-locale=${locale}; path=/; max-age=31536000; samesite=lax`;
}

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
    atmosphereAria: string;
  };
  nav: Array<{
    id: NavSectionId;
    label: string;
  }>;
  hero: {
    primaryCta: string;
    secondaryCta: string;
    scrollCue: string;
  };
  projects: {
    title: string;
    allWorks: string;
    viewAllCta: string;
    archiveTitle: string;
    backHome: string;
    moreOnGithub: string;
    filterAll: string;
    viewIndex: string;
    viewGallery: string;
    filters: Record<WorkCategory, string>;
    livePreview: string;
    exitLivePreview: string;
    visit: string;
    viewSource: string;
    categoryLabel: string;
    stackLabel: string;
    works: {
      scenery: {
        status: string;
        title: string;
        desc: string;
      };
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
    stirBreeze: string;
    copied: string;
    copyDomain: string;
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
    atmosphereTitle: string;
    sceneryWork: string;
    christmasWork: string;
    sourceRepo: string;
    backToTop: string;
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
      atmosphereAria: "切换夜樱或晨樱",
    },
    nav: [
      { id: "overview", label: "首页" },
      { id: "projects", label: "项目" },
      { id: "about", label: "关于" },
    ],
    hero: {
      primaryCta: "浏览作品",
      secondaryCta: "关于",
      scrollCue: "SCROLL",
    },
    projects: {
      title: "精选作品",
      allWorks: "全部作品",
      viewAllCta: "查看全部作品",
      archiveTitle: "全部作品",
      backHome: "首页",
      moreOnGithub: "更多源码见 GitHub",
      filterAll: "全部",
      viewIndex: "索引",
      viewGallery: "画廊",
      filters: {
        interactive: "3D 交互",
        web: "网站 / 开源",
      },
      livePreview: "原位试玩",
      exitLivePreview: "返回预览",
      visit: "访问",
      viewSource: "源码",
      categoryLabel: "类别",
      stackLabel: "技术栈",
      works: {
        scenery: {
          status: "LIVE",
          title: "景录",
          desc: "实景三维山水漫游，收录杭州西湖、宁波东钱湖，支持步行泛舟与五种时辰天气切换。",
        },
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
      stirBreeze: "拂樱",
      copied: "已复制",
      copyDomain: "复制",
      backHome: "首页",
      exploreWorks: "全部作品",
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
      atmosphereTitle: "主题",
      sceneryWork: "景录",
      christmasWork: "雪夜圣诞树",
      sourceRepo: "主站源码",
      backToTop: "顶部",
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
      atmosphereAria: "Toggle Night or Dawn",
    },
    nav: [
      { id: "overview", label: "Home" },
      { id: "projects", label: "Projects" },
      { id: "about", label: "About" },
    ],
    hero: {
      primaryCta: "Selected Works",
      secondaryCta: "About",
      scrollCue: "SCROLL",
    },
    projects: {
      title: "Selected Works",
      allWorks: "All Works",
      viewAllCta: "View All Works",
      archiveTitle: "All Projects",
      backHome: "Home",
      moreOnGithub: "More on GitHub",
      filterAll: "All",
      viewIndex: "Index",
      viewGallery: "Gallery",
      filters: {
        interactive: "3D & Interactive",
        web: "Web & Open Source",
      },
      livePreview: "Live Preview",
      exitLivePreview: "Back to Still",
      visit: "Visit",
      viewSource: "Source",
      categoryLabel: "Category",
      stackLabel: "Stack",
      works: {
        scenery: {
          status: "LIVE",
          title: "Scenery",
          desc: "Interactive 3D landscape roaming across West Lake and Dongqian Lake with walking, boating, and 5 time/weather moods.",
        },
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
      stirBreeze: "Breeze",
      copied: "Copied",
      copyDomain: "Copy",
      backHome: "Home",
      exploreWorks: "All Works",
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
      atmosphereTitle: "Mode",
      sceneryWork: "Scenery",
      christmasWork: "Snowy Night Tree",
      sourceRepo: "Source",
      backToTop: "Top",
    },
  },
};

export function getDictionary(locale: Locale): SiteDictionary {
  return DICTIONARIES[locale];
}
