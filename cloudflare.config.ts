import { bindings, defineConfig, defineWorker } from "cf/config";

const r2Bucket = process.env.R2_BUCKET?.trim() || "dewletter-assets";

export default defineConfig({
  worker: defineWorker({
    name: "dewletter",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-15",
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      ASSETS_BUCKET: bindings.r2({ name: r2Bucket }),
    },
  }),
});
