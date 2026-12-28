#!/usr/bin/env node
/**
 * Sync local 3D model binaries (`.glb`, `.gltf`, `.bin`, `.ktx2`) from `public/`
 * to Cloudflare R2 using the project's installed `cf` CLI.
 *
 * Usage:
 *   pnpm run r2:sync -- --dry-run
 *   pnpm run r2:sync -- --local
 *   pnpm run r2:sync
 *   pnpm run r2:sync -- --bucket dewletter-assets --prefix models
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { extname, join, posix, relative, resolve } from "node:path";

const MIME_BY_EXT = {
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".bin": "application/octet-stream",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ktx2": "image/ktx2",
};

const DEFAULT_BUCKET = "dewletter-assets";
const DEFAULT_PREFIX = "models";

function parseArgs(argv) {
  const opts = {
    bucket: process.env.R2_BUCKET ?? DEFAULT_BUCKET,
    prefix: DEFAULT_PREFIX,
    dryRun: false,
    local: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--bucket" || arg === "-b") opts.bucket = argv[++i] ?? "";
    else if (arg === "--prefix" || arg === "-p") opts.prefix = (argv[++i] ?? "").replace(/^\/+|\/+$/g, "");
    else if (arg === "--all") opts.prefix = "";
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--local") opts.local = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: pnpm run r2:sync -- [--bucket <name>] [--prefix <subdir> | --all] [--dry-run] [--local]",
      );
      process.exit(0);
    }
  }
  return opts;
}

function collectFiles(rootDir, currentDir) {
  if (!existsSync(currentDir)) return [];
  const results = [];
  for (const entry of readdirSync(currentDir)) {
    if (entry.startsWith(".")) continue;
    const full = join(currentDir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectFiles(rootDir, full));
    } else {
      const ext = extname(entry).toLowerCase();
      if (ext in MIME_BY_EXT) {
        const key = relative(rootDir, full).split("\\").join("/");
        results.push({ full, key: posix.normalize(key), contentType: MIME_BY_EXT[ext], size: stat.size });
      }
    }
  }
  return results.sort((a, b) => a.key.localeCompare(b.key));
}

const { bucket, prefix, dryRun, local } = parseArgs(process.argv.slice(2));
if (!bucket) {
  console.error("Missing bucket name. Pass --bucket <name> or set R2_BUCKET.");
  process.exit(1);
}

const publicDir = resolve(process.cwd(), "public");
const scanDir = prefix ? resolve(publicDir, prefix) : publicDir;
const files = collectFiles(publicDir, scanDir);

if (!files.length) {
  console.log("No binary assets found under", scanDir);
  process.exit(0);
}

const totalMB = (files.reduce((sum, f) => sum + f.size, 0) / (1024 * 1024)).toFixed(2);
console.log(
  `${dryRun ? "[dry-run] " : ""}Syncing ${files.length} files (${totalMB} MB) -> R2 bucket "${bucket}"${local ? " (local)" : ""}`,
);

for (const file of files) {
  const args = [
    "exec",
    "cf",
    "r2",
    "objects",
    "put",
    file.key,
    "--bucket-name",
    bucket,
    "--file",
    file.full,
    "--content-type",
    file.contentType,
    ...(local ? ["--local"] : []),
  ];
  if (dryRun) {
    console.log(`  PUT ${file.key} (${(file.size / 1024).toFixed(1)} KB, ${file.contentType})`);
    continue;
  }
  console.log(`  Uploading ${file.key} (${(file.size / 1024).toFixed(1)} KB)...`);
  execFileSync("pnpm", args, { stdio: "inherit" });
}

console.log(dryRun ? "Dry run complete." : "R2 sync complete.");
