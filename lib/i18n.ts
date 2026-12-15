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
  chapters: Array<{
    id: "overview" | "projects" | "writing" | "about";
    num: string;
    label: string;
    stageNote: string;
  }>;
  overview: {
    eyebrow: string;
    taglineAccent: string;
    bio: string;
    primaryCta: string;
    secondaryCta: string;
    dragHint: string;
    scrollCue: string;
    highlights: Array<{ label: string; value: string }>;
  };
  projects: {
    eyebrow: string;
    title: string;
    repoStatus: string;
    repoDesc: string;
    viewSource: string;
    upcomingNum: string;
    upcomingTitle: string;
    moreOnGithub: string;
  };
  writing: {
    eyebrow: string;
    title: string;
    statusBadge: string;
    placeholderBody: string;
    topics: string[];
  };
  about: {
    eyebrow: string;
    bio: string;
    labels: {
      name: string;
      domain: string;
      github: string;
      project: string;
    };
    backToTop: string;
    footerNote: string;
  };
}

const DICTIONARIES: Record<Locale, SiteDictionary> = {
  zh: {
    meta: {
      title: "Daidoji Tomoyo — dewletter.com",
      description: "Daidoji Tomoyo 的个人主页与创作空间（dewletter.com）。",
    },
    topbar: {
      github: "GitHub",
      nightLabel: "夜樱",
      dawnLabel: "晨樱",
    },
    chapters: [
      { id: "overview", num: "01", label: "概览", stageNote: "01 · 初萌" },
      { id: "projects", num: "02", label: "项目", stageNote: "02 · 抽枝" },
      { id: "writing", num: "03", label: "文章", stageNote: "03 · 繁花" },
      { id: "about", num: "04", label: "关于", stageNote: "04 · 落英" },
    ],
    overview: {
      eyebrow: "DEWLETTER.COM",
      taglineAccent: "Craft · Code · 3D Web",
      bio: "独立开发者，构建产品、开源项目与有温度的互动网页。",
      primaryCta: "查看项目",
      secondaryCta: "GitHub",
      dragHint: "向下滚动，樱枝随卷生长",
      scrollCue: "向下滚动",
      highlights: [
        { label: "方向", value: "独立产品 · 3D 交互" },
        { label: "开源", value: "@DaidojiTomoyo" },
        { label: "驱动", value: "Next.js · Three.js" },
      ],
    },
    projects: {
      eyebrow: "02 / PROJECTS",
      title: "项目",
      repoStatus: "OPEN SOURCE",
      repoDesc: "个人 3D 空间主站 · Next.js & Three.js",
      viewSource: "源码",
      upcomingNum: "01",
      upcomingTitle: "即将上线 · Forthcoming",
      moreOnGithub: "更多见 GitHub",
    },
    writing: {
      eyebrow: "03 / WRITING",
      title: "文章",
      statusBadge: "SOON",
      placeholderBody: "关于 3D 图形、前端工程与独立产品的笔记，即将发布。",
      topics: ["WebGL", "Engineering", "Design", "Indie"],
    },
    about: {
      eyebrow: "04 / ABOUT",
      bio: "以工程与审美打磨有辨识度的数字作品。",
      labels: {
        name: "名字",
        domain: "域名",
        github: "GitHub",
        project: "仓库",
      },
      backToTop: "回到顶部",
      footerNote: "© 2026 Daidoji Tomoyo",
    },
  },
  en: {
    meta: {
      title: "Daidoji Tomoyo — dewletter.com",
      description: "Personal space of Daidoji Tomoyo (dewletter.com).",
    },
    topbar: {
      github: "GitHub",
      nightLabel: "Night",
      dawnLabel: "Dawn",
    },
    chapters: [
      { id: "overview", num: "01", label: "Overview", stageNote: "01 · Sprout" },
      { id: "projects", num: "02", label: "Projects", stageNote: "02 · Branch" },
      { id: "writing", num: "03", label: "Writing", stageNote: "03 · Blossom" },
      { id: "about", num: "04", label: "About", stageNote: "04 · Petal Drift" },
    ],
    overview: {
      eyebrow: "DEWLETTER.COM",
      taglineAccent: "Craft · Code · 3D Web",
      bio: "Independent developer crafting products, open source & poetic web experiences.",
      primaryCta: "Projects",
      secondaryCta: "GitHub",
      dragHint: "Scroll to watch the sakura grow",
      scrollCue: "Scroll",
      highlights: [
        { label: "FOCUS", value: "Products · 3D Web" },
        { label: "OPEN SOURCE", value: "@DaidojiTomoyo" },
        { label: "STACK", value: "Next.js · Three.js" },
      ],
    },
    projects: {
      eyebrow: "02 / PROJECTS",
      title: "Projects",
      repoStatus: "OPEN SOURCE",
      repoDesc: "Personal 3D space · Next.js & Three.js",
      viewSource: "Source",
      upcomingNum: "01",
      upcomingTitle: "Forthcoming",
      moreOnGithub: "More on GitHub",
    },
    writing: {
      eyebrow: "03 / WRITING",
      title: "Writing",
      statusBadge: "SOON",
      placeholderBody: "Notes on 3D, engineering & craft — coming soon.",
      topics: ["WebGL", "Engineering", "Design", "Indie"],
    },
    about: {
      eyebrow: "04 / ABOUT",
      bio: "Engineering distinctive software & interactive web experiences.",
      labels: {
        name: "Name",
        domain: "Domain",
        github: "GitHub",
        project: "Repo",
      },
      backToTop: "Top",
      footerNote: "© 2026 Daidoji Tomoyo",
    },
  },
};

export function getDictionary(locale: Locale): SiteDictionary {
  return DICTIONARIES[locale];
}
