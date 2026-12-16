export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export const SITE = {
  name: "Daidoji Tomoyo",
  domain: "dewletter.com",
  url: "https://dewletter.com",
  githubHandle: "DaidojiTomoyo",
  githubUrl: "https://github.com/DaidojiTomoyo",
  repoName: "dewletter.com",
  repoFullName: "DaidojiTomoyo/dewletter.com",
  repoUrl: "https://github.com/DaidojiTomoyo/dewletter.com",
  stack: ["Next.js", "React", "Three.js", "WebGL", "Cloudflare"] as const,
  works: {
    scenery: {
      domain: "scenery.dewletter.com",
      url: "https://scenery.dewletter.com/",
      previewImage: "/projects/scenery.webp",
      year: 2026,
      stack: ["Next.js", "Three.js", "WebGL", "Cloudflare"] as const,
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
      stack: ["Next.js", "Three.js", "Cloudflare"] as const,
    },
  },
} as const;
