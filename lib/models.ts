const defaultBase = (process.env.NEXT_PUBLIC_ASSET_BASE_URL ?? "").trim().replace(/\/+$/, "");

/**
 * Resolve a binary 3D model path.
 * Uses local `public/` paths when `NEXT_PUBLIC_ASSET_BASE_URL` is unset,
 * `/r2` by default in `vinext` / Cloudflare Workers, or any custom R2 domain.
 */
export function assetUrl(path: string, base = defaultBase): string {
  const cleanBase = base.trim().replace(/\/+$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return cleanBase ? `${cleanBase}${normalized}` : normalized;
}

export const MODELS = {
  wand:
    (process.env.NEXT_PUBLIC_WAND_MODEL_URL ?? "").trim() ||
    assetUrl("/models/sealing-wand.glb"),
  hanami:
    (process.env.NEXT_PUBLIC_HANAMI_MODEL_URL ?? "").trim() ||
    assetUrl("/models/hanami.glb"),
} as const;
