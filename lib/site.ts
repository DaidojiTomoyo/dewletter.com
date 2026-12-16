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
  works: {
    christmas: {
      domain: "christmas.dewletter.com",
      url: "https://christmas.dewletter.com/",
      repoFullName: "DaidojiTomoyo/christmas-tree",
      repoUrl: "https://github.com/DaidojiTomoyo/christmas-tree",
      previewImage: "/projects/christmas.webp",
      year: 2026,
      stack: ["Three.js", "WebGL", "Web Audio"],
    },
    dewletter: {
      domain: "dewletter.com",
      url: "https://dewletter.com",
      repoFullName: "DaidojiTomoyo/dewletter.com",
      repoUrl: "https://github.com/DaidojiTomoyo/dewletter.com",
      previewImage: "/projects/dewletter.webp",
      year: 2026,
      stack: ["Next.js", "Three.js", "Cloudflare"],
    },
  },
  marqueeItems: [
    { text: "Daidoji Tomoyo", style: "serif" },
    { text: "DEWLETTER.COM", style: "mono" },
    { text: "christmas.dewletter.com", style: "mono" },
    { text: "Next.js", style: "mono" },
    { text: "Three.js", style: "serif" },
    { text: "WebGL", style: "mono" },
    { text: "Cloudflare", style: "mono" },
    { text: "GitHub", style: "serif" },
  ],
} as const;
