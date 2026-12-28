export const SITE = {
  name: "Daidoji Tomoyo",
  brand: "dewletter",
  url: "https://dewletter.com",
  github:
    (process.env.NEXT_PUBLIC_GITHUB_URL ?? "").trim() ||
    "https://github.com/DaidojiTomoyo",
  x:
    (process.env.NEXT_PUBLIC_X_URL ?? "").trim() ||
    "https://x.com/DaidojiTomoyo",
  instagram:
    (process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "").trim() ||
    "https://www.instagram.com/daidojitomoyo",
  wechat: {
    name: (process.env.NEXT_PUBLIC_WECHAT_NAME ?? "").trim() || "又要睡觉了",
    qr: "/wechat-qr.png",
  },
} as const;

export type ProjectId = "scenery" | "christmas";

export const PROJECTS: Record<ProjectId, { name: string; url: string }> = {
  scenery: { name: "Scenery", url: "https://scenery.dewletter.com/" },
  christmas: { name: "Snowy Night Tree", url: "https://christmas.dewletter.com/" },
};

export interface Shot {
  src: string;
  title: string;
  project: ProjectId;
  /** width / height */
  ratio: number;
}

const s = (file: string, title: string): Shot => ({
  src: `/gallery/${file}.webp`,
  title,
  project: "scenery",
  ratio: 1.6,
});
const c = (file: string, title: string): Shot => ({
  src: `/gallery/${file}.webp`,
  title,
  project: "christmas",
  ratio: 1024 / 595,
});

export const SHOTS: Shot[] = [
  s("s01-westlake-moon", "西湖 · 月夜"),
  c("c05-aurora", "极光之夜"),
  s("s03-westlake-dusk", "西湖 · 黄昏"),
  s("s13-palace-corridor", "颐和园 · 长廊"),
  c("c02-fireplace", "壁炉客厅"),
  s("s07-dongqian-lighthouse", "东钱湖 · 灯塔"),
  s("s17-pier-snow", "栈桥 · 飘雪"),
  s("s05-westlake-boat", "西湖 · 泛舟"),
  c("c03-villa", "山麓别墅"),
  s("s10-palace-archway", "颐和园 · 牌楼"),
  s("s08-dongqian-night", "东钱湖 · 水街"),
  s("s16-pier-oldtown", "栈桥 · 老城"),
  c("c04-snowfield", "月下雪原"),
  s("s02-westlake-dawn", "西湖 · 清晨"),
  s("s12-palace-boat", "颐和园 · 石舫"),
  s("s04-westlake-rain", "西湖 · 烟雨"),
  c("c01-square", "冬日街区"),
  s("s15-pier-coast", "栈桥 · 远眺"),
  s("s06-dongqian-dawn", "东钱湖 · 小普陀"),
  c("c06-dusk", "鎏金暮色"),
  s("s11-palace-tower", "颐和园 · 昆明湖"),
  s("s14-pier-dawn", "栈桥 · 清晨"),
  c("c07-stardust", "星尘"),
  s("s09-dongqian-causeway", "东钱湖 · 长堤"),
];
