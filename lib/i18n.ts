export const LOCALES = ["zh", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export type GalleryTheme = "dark" | "light";
export type ExhibitionView = "gallery" | "list";
export type NavRouteId = "overview" | "projects" | "about";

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
    index: string;
    works: string;
    info: string;
    github: string;
    wechat: string;
    themeAria: string;
    viewGallery: string;
    viewList: string;
  };
  wechat: {
    kicker: string;
    scanHint: string;
    copyName: string;
    copiedName: string;
    qrBadge: string;
    closeAria: string;
  };
  gallery: {
    walkingPast: string;
    enterWork: string;
    stepBack: string;
    tryLive: string;
    launchSite: string;
    viewSource: string;
    cursorTip: string;
    scrollHintLine1: string;
    scrollHintLine2: string;
    prevAria: string;
    nextAria: string;
    noteKicker: string;
    noteTitle: string;
    noteBody: string;
    noteAction: string;
    noteWechat: string;
    closeNoteAria: string;
  };
  inspector: {
    backToWall: string;
    liveSandbox: string;
    exitSandbox: string;
    loadingSandbox: string;
    collectionLabel: string;
    editionLabel: string;
    domainLabel: string;
    mediumLabel: string;
    visitSite: string;
    sourceCode: string;
  };
  collections: {
    scenery: {
      title: string;
      countLabel: string;
      actionLabel: string;
      plates: {
        westLake: { title: string; meta: string; desc: string };
        dongqian: { title: string; meta: string; desc: string };
        summerPalace: { title: string; meta: string; desc: string };
        zhanqiao: { title: string; meta: string; desc: string };
      };
    };
    christmas: {
      title: string;
      countLabel: string;
      actionLabel: string;
      plate: { title: string; meta: string; desc: string };
    };
    dewletter: {
      title: string;
      countLabel: string;
      actionLabel: string;
      plate: { title: string; meta: string; desc: string };
    };
  };
  about: {
    bioParagraphs: string[];
    specsHeading: string;
    mediumsHeading: string;
    projectsHeading: string;
    ringHint: string;
    copied: string;
    copy: string;
    labels: {
      domain: string;
      wechat: string;
      github: string;
      source: string;
      scenery: string;
      christmas: string;
    };
  };
  footer: {
    rights: string;
    indexLink: string;
    worksLink: string;
    infoLink: string;
  };
}

const DICTIONARIES: Record<Locale, SiteDictionary> = {
  zh: {
    meta: {
      title: "Daidoji Tomoyo — dewletter.com",
      projectsTitle: "Index — Daidoji Tomoyo",
      aboutTitle: "Info — Daidoji Tomoyo",
      description: "Daidoji Tomoyo · Three.js / WebGL / Next.js · dewletter.com",
    },
    topbar: {
      index: "Index",
      works: "Works",
      info: "Info",
      github: "GitHub",
      wechat: "公众号",
      themeAria: "切换暗室或纸本主题",
      viewGallery: "GALLERY",
      viewList: "LIST",
    },
    wechat: {
      kicker: "WECHAT OFFICIAL // 微信公众号",
      scanHint: "微信扫码或长按二维码关注",
      copyName: "复制公众号名称",
      copiedName: "已复制「又要睡觉了」",
      qrBadge: "二维码",
      closeAria: "关闭公众号卡片",
    },
    gallery: {
      walkingPast: "YOU ARE WALKING PAST",
      enterWork: "走近检视与试玩 →",
      stepBack: "← 退回长廊漫游",
      tryLive: "原位 3D 试玩",
      launchSite: "访问线上 ↗",
      viewSource: "查看源码 ↗",
      cursorTip: "LOOK CLOSER",
      scrollHintLine1: "SCROLL OR DRAG TO WALK ROUND",
      scrollHintLine2: "CLICK A PAINTING TO LOOK CLOSER",
      prevAria: "上一展区",
      nextAria: "下一展区",
      noteKicker: "EXHIBITION NOTE",
      noteTitle: "来自数字展厅的便签",
      noteBody:
        "展墙陈列《景录》四处三维山水实景、《雪夜圣诞树》与本站开源工程。滚轮或拖拽即可沿弧廊漫步。",
      noteAction: "查看完整列表 →",
      noteWechat: "公众号 · 又要睡觉了",
      closeNoteAria: "折起便签",
    },
    inspector: {
      backToWall: "← 返回展厅",
      liveSandbox: "在展框内实时试玩",
      exitSandbox: "返回静态画幅",
      loadingSandbox: "LOADING LIVE 3D SCENE...",
      collectionLabel: "所属系列",
      editionLabel: "年份",
      domainLabel: "线上地址",
      mediumLabel: "技术媒材",
      visitSite: "访问线上站点 ↗",
      sourceCode: "GitHub 源码 ↗",
    },
    collections: {
      scenery: {
        title: "SCENERY · 景录",
        countLabel: "04 SCENES",
        actionLabel: "SCENERY.DEWLETTER.COM →",
        plates: {
          westLake: {
            title: "杭州西湖 · 苏堤春晓与雷峰夕照",
            meta: "SCENERY 01 · WEST LAKE, HANGZHOU",
            desc: "实景三维西湖山水漫游，支持石桥步行、摇橹泛舟与晨昏晴雨五种时辰光影切换。",
          },
          dongqian: {
            title: "宁波东钱湖 · 水上观音与湖心长堤",
            meta: "SCENERY 02 · DONGQIAN LAKE, NINGBO",
            desc: "还原宁波东钱湖烟波浩渺的水域栈道、水上观音造像与远山云影反射。",
          },
          summerPalace: {
            title: "北京颐和园 · 知春亭与万寿山远眺",
            meta: "SCENERY 03 · SUMMER PALACE, BEIJING",
            desc: "昆明湖畔知春亭彩绘梁枋、汉白玉台基与万寿山佛香阁远景三维重建。",
          },
          zhanqiao: {
            title: "青岛栈桥 · 回澜阁与海湾白帆",
            meta: "SCENERY 04 · ZHANQIAO PIER, QINGDAO",
            desc: "漫步青岛百年海岸栈桥，远眺八角重檐回澜阁、海鸥掠空与碧海风帆。",
          },
        },
      },
      christmas: {
        title: "SNOWY NIGHT TREE · 雪夜圣诞树",
        countLabel: "01 INTERACTIVE SCENE",
        actionLabel: "CHRISTMAS.DEWLETTER.COM →",
        plate: {
          title: "雪夜圣诞树 · 动态飘雪与八音盒光影",
          meta: "WINTER EDITION · WEBGL & WEB AUDIO",
          desc: "3D 交互雪夜圣诞树，支持多场景氛围切换、粒子飘雪物理、暖金灯串与八音盒配乐。",
        },
      },
      dewletter: {
        title: "DEWLETTER.COM · 个人数字展厅",
        countLabel: "OPEN SOURCE",
        actionLabel: "GITHUB REPOSITORY →",
        plate: {
          title: "dewletter.com · 环形三维画廊与主站源码",
          meta: "MONOGRAPH · THREE.JS & NEXT.JS",
          desc: "基于 Three.js 环形回廊建筑空间、自定义 GLSL 着色器与 Cloudflare Workers 构建，完整源码开源。",
        },
      },
    },
    about: {
      bioParagraphs: [
        "Daidoji Tomoyo，独立构建三维网页与交互空间作品，主域名 dewletter.com。",
        "以 Three.js、WebGL 自定义着色器与现代 React / Next.js 架构为主要创作媒材，探索无需下载即可在浏览器内自由漫步的数字景观。",
        "在《景录》中重建杭州西湖、宁波东钱湖、北京颐和园与青岛栈桥四处三维山水；在《雪夜圣诞树》中刻画冬夜光影与八音盒声景。",
        "本站 dewletter.com 及其完整工程代码均在 GitHub 开源。",
      ],
      specsHeading: "Directory & Links",
      mediumsHeading: "Mediums & Stack",
      projectsHeading: "SELECTED PROJECTS",
      ringHint: "← DRAG OR CLICK TO TURN →",
      copied: "Copied",
      copy: "Copy",
      labels: {
        domain: "Primary Domain",
        wechat: "微信公众号",
        github: "GitHub Profile",
        source: "Site Open-Source Repo",
        scenery: "Scenery · 景录 (04 Scenes)",
        christmas: "Snowy Night Tree · 雪夜圣诞树",
      },
    },
    footer: {
      rights: "Daidoji Tomoyo",
      indexLink: "Index",
      worksLink: "Works",
      infoLink: "Info",
    },
  },
  en: {
    meta: {
      title: "Daidoji Tomoyo — dewletter.com",
      projectsTitle: "Works — Daidoji Tomoyo",
      aboutTitle: "Info — Daidoji Tomoyo",
      description: "Daidoji Tomoyo · Three.js / WebGL / Next.js · dewletter.com",
    },
    topbar: {
      index: "Index",
      works: "Works",
      info: "Info",
      github: "GitHub",
      wechat: "WeChat",
      themeAria: "Toggle Dark or Light theme",
      viewGallery: "GALLERY",
      viewList: "LIST",
    },
    wechat: {
      kicker: "WECHAT OFFICIAL ACCOUNT",
      scanHint: "Scan or long-press QR code in WeChat to follow",
      copyName: "Copy Account Name",
      copiedName: "Copied “又要睡觉了”",
      qrBadge: "QR Code",
      closeAria: "Close WeChat card",
    },
    gallery: {
      walkingPast: "YOU ARE WALKING PAST",
      enterWork: "LOOK CLOSER →",
      stepBack: "← STEP BACK TO CORRIDOR",
      tryLive: "TRY LIVE 3D",
      launchSite: "LAUNCH SITE ↗",
      viewSource: "VIEW SOURCE ↗",
      cursorTip: "LOOK CLOSER",
      scrollHintLine1: "SCROLL OR DRAG TO WALK ROUND",
      scrollHintLine2: "CLICK A PAINTING TO LOOK CLOSER",
      prevAria: "Previous collection",
      nextAria: "Next collection",
      noteKicker: "EXHIBITION NOTE",
      noteTitle: "Postcard from the Rotunda",
      noteBody:
        "Exhibiting four 3D landscapes from Scenery, Snowy Night Tree, and the open-source dewletter.com. Scroll or drag to walk the corridor.",
      noteAction: "Open List Index →",
      noteWechat: "WeChat · 又要睡觉了",
      closeNoteAria: "Fold note",
    },
    inspector: {
      backToWall: "← Back to Gallery",
      liveSandbox: "Launch Live in Frame",
      exitSandbox: "Back to Still Print",
      loadingSandbox: "LOADING LIVE 3D SCENE...",
      collectionLabel: "Collection",
      editionLabel: "Edition",
      domainLabel: "URL",
      mediumLabel: "Mediums",
      visitSite: "Visit Live Site ↗",
      sourceCode: "GitHub Repository ↗",
    },
    collections: {
      scenery: {
        title: "SCENERY",
        countLabel: "04 SCENES",
        actionLabel: "SCENERY.DEWLETTER.COM →",
        plates: {
          westLake: {
            title: "West Lake, Hangzhou — Su Causeway & Leifeng Pagoda",
            meta: "SCENERY 01 · WEST LAKE",
            desc: "Realtime 3D roaming across Hangzhou's West Lake with stone bridges, wooden rowboats, lotus coves, and five atmospheric times of day.",
          },
          dongqian: {
            title: "Dongqian Lake, Ningbo — Water Guanyin & Boardwalk",
            meta: "SCENERY 02 · DONGQIAN LAKE",
            desc: "Expansive 3D water reflections, timber causeways, and the lakeside Guanyin sanctuary across Dongqian Lake.",
          },
          summerPalace: {
            title: "Summer Palace, Beijing — Zhichun Pavilion",
            meta: "SCENERY 03 · SUMMER PALACE",
            desc: "Architectural 3D reconstruction of Zhichun Pavilion along Kunming Lake looking toward Longevity Hill.",
          },
          zhanqiao: {
            title: "Zhanqiao Pier, Qingdao — Huilan Pavilion",
            meta: "SCENERY 04 · ZHANQIAO PIER",
            desc: "Coastal 3D walk along Qingdao's historic stone pier out to the octagonal Huilan Pavilion and sailing bay.",
          },
        },
      },
      christmas: {
        title: "SNOWY NIGHT TREE",
        countLabel: "01 INTERACTIVE SCENE",
        actionLabel: "CHRISTMAS.DEWLETTER.COM →",
        plate: {
          title: "Snowy Night Tree — Winter Lights & Music Box",
          meta: "WINTER EDITION · WEBGL & WEB AUDIO",
          desc: "Interactive 3D snowy-night Christmas tree featuring multi-scene lighting moods, snowfall physics, and music box melodies.",
        },
      },
      dewletter: {
        title: "DEWLETTER.COM",
        countLabel: "OPEN SOURCE",
        actionLabel: "GITHUB REPOSITORY →",
        plate: {
          title: "dewletter.com — Rotunda Gallery & Open-Source Code",
          meta: "MONOGRAPH · THREE.JS & NEXT.JS",
          desc: "Personal official site engineered as a curved 3D museum corridor with custom GLSL shaders on Cloudflare Workers.",
        },
      },
    },
    about: {
      bioParagraphs: [
        "Daidoji Tomoyo is an independent developer creating interactive 3D web spaces at dewletter.com.",
        "Working with Three.js, custom GLSL shaders, and Next.js to craft navigable landscapes and spatial interfaces directly inside the browser.",
        "Creator of Scenery—featuring four realtime 3D Chinese landmarks (West Lake, Dongqian Lake, Summer Palace, Zhanqiao Pier)—and Snowy Night Tree.",
        "The full source code powering dewletter.com is published openly on GitHub.",
      ],
      specsHeading: "Directory & Links",
      mediumsHeading: "Mediums & Stack",
      projectsHeading: "SELECTED PROJECTS",
      ringHint: "← DRAG OR CLICK TO TURN →",
      copied: "Copied",
      copy: "Copy",
      labels: {
        domain: "Primary Domain",
        wechat: "WeChat Official",
        github: "GitHub Profile",
        source: "Site Open-Source Repo",
        scenery: "Scenery (04 3D Scenes)",
        christmas: "Snowy Night Tree",
      },
    },
    footer: {
      rights: "Daidoji Tomoyo",
      indexLink: "Index",
      worksLink: "Works",
      infoLink: "Info",
    },
  },
};

export function getDictionary(locale: Locale): SiteDictionary {
  return DICTIONARIES[locale];
}
