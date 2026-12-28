import { defineConfig, loadEnv } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "NEXT_PUBLIC_");
  const pick = (key: string, fallback = "") => process.env[key] ?? env[key] ?? fallback;

  return {
    define: {
      "process.env.NEXT_PUBLIC_ASSET_BASE_URL": JSON.stringify(
        pick("NEXT_PUBLIC_ASSET_BASE_URL", "/r2"),
      ),
      "process.env.NEXT_PUBLIC_WAND_MODEL_URL": JSON.stringify(
        pick("NEXT_PUBLIC_WAND_MODEL_URL"),
      ),
      "process.env.NEXT_PUBLIC_HANAMI_MODEL_URL": JSON.stringify(
        pick("NEXT_PUBLIC_HANAMI_MODEL_URL"),
      ),
      "process.env.NEXT_PUBLIC_X_URL": JSON.stringify(pick("NEXT_PUBLIC_X_URL")),
      "process.env.NEXT_PUBLIC_INSTAGRAM_URL": JSON.stringify(
        pick("NEXT_PUBLIC_INSTAGRAM_URL"),
      ),
      "process.env.NEXT_PUBLIC_GITHUB_URL": JSON.stringify(pick("NEXT_PUBLIC_GITHUB_URL")),
      "process.env.NEXT_PUBLIC_WECHAT_NAME": JSON.stringify(pick("NEXT_PUBLIC_WECHAT_NAME")),
    },
    plugins: [
      vinext(),
      cloudflare({
        viteEnvironment: {
          name: "rsc",
          childEnvironments: ["ssr"],
        },
      }),
    ],
  };
});
