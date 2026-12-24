export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export const SITE = {
  name: "Daidoji Tomoyo",
  moniker: "“DEWLETTER”",
  firstName: "DAIDOJI",
  lastName: "TOMOYO",
  domain: "dewletter.com",
  url: "https://dewletter.com",
  githubHandle: "DaidojiTomoyo",
  githubUrl: "https://github.com/DaidojiTomoyo",
  repoName: "dewletter.com",
  repoFullName: "DaidojiTomoyo/dewletter.com",
  repoUrl: "https://github.com/DaidojiTomoyo/dewletter.com",
  wechat: {
    name: "又要睡觉了",
    qrImage: "/wechat-qr.png",
  },
  stack: [
    "Next.js",
    "React 19",
    "Three.js",
    "WebGL / GLSL",
    "TypeScript",
    "Tailwind CSS",
    "Cloudflare Workers",
  ] as const,
  works: {
    scenery: {
      domain: "scenery.dewletter.com",
      url: "https://scenery.dewletter.com/",
      year: 2026,
      stack: ["Next.js", "Three.js", "WebGL", "Cloudflare"] as const,
      covers: {
        westLake: "/projects/west-lake.webp",
        dongqian: "/projects/dongqian.webp",
        summerPalace: "/projects/summer-palace.webp",
        zhanqiao: "/projects/zhanqiao.webp",
      },
    },
    christmas: {
      domain: "christmas.dewletter.com",
      url: "https://christmas.dewletter.com/",
      repoFullName: "DaidojiTomoyo/christmas-tree",
      repoUrl: "https://github.com/DaidojiTomoyo/christmas-tree",
      previewImage: "/projects/christmas.webp",
      year: 2026,
      stack: ["Three.js", "WebGL", "Web Audio"] as const,
    },
    dewletter: {
      domain: "dewletter.com",
      url: "https://dewletter.com",
      repoFullName: "DaidojiTomoyo/dewletter.com",
      repoUrl: "https://github.com/DaidojiTomoyo/dewletter.com",
      previewImage: "/projects/dewletter.webp",
      year: 2026,
      stack: ["Next.js", "Three.js", "GLSL", "Cloudflare"] as const,
    },
  },
} as const;
