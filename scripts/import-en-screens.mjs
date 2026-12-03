#!/usr/bin/env node
/**
 * Converts incoming English iOS app captures from
 * `/mnt/keepcook-shared/KeepCook/captures/2026-12-03-site-shots-en/`
 * into 540x1174 WebP files under `public/landing/` matching the Korean capture optimization.
 *
 * Expected source names (PNG or WebP, plus optional `-dark` variants):
 *   en-01-fridge(.png|.webp)     -> public/landing/fridge-en.webp
 *   en-02-recipe(.png|.webp)     -> public/landing/recipe-en.webp
 *   en-03-allergy(.png|.webp)    -> public/landing/allergy-warning-en.webp
 *   en-04-assistant(.png|.webp)  -> public/landing/assistant-en.webp
 *   en-05-voice(.png|.webp)      -> public/landing/cooking-en.webp
 *
 * Usage: node scripts/import-en-screens.mjs [sourceDir]
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "landing");
const sourceDir = resolve(
  process.argv[2] ?? "/mnt/keepcook-shared/KeepCook/captures/2026-12-03-site-shots-en",
);

const MAPPING = [
  { source: "en-01-fridge", target: "fridge-en" },
  { source: "en-02-recipe", target: "recipe-en" },
  { source: "en-03-allergy", target: "allergy-warning-en" },
  { source: "en-04-assistant", target: "assistant-en" },
  { source: "en-05-voice", target: "cooking-en" },
];

const VARIANTS = ["", "-dark"];
const WIDTH = 540;
const HEIGHT = 1174;
const QUALITY = 84;

function findSource(baseName) {
  for (const ext of [".png", ".webp", ".jpg", ".jpeg"]) {
    const candidate = join(sourceDir, `${baseName}${ext}`);
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function convertToWebp(inputPath, outputPath) {
  execFileSync(
    "python3",
    [
      "-c",
      [
        "from PIL import Image",
        "import sys",
        `img = Image.open(sys.argv[1]).convert('RGB').resize((${WIDTH}, ${HEIGHT}), Image.Resampling.LANCZOS)`,
        `img.save(sys.argv[2], 'WEBP', quality=${QUALITY}, method=6)`,
      ].join("; "),
      inputPath,
      outputPath,
    ],
    { stdio: "inherit" },
  );
}

let converted = 0;
let missing = 0;

for (const entry of MAPPING) {
  for (const suffix of VARIANTS) {
    const src = findSource(`${entry.source}${suffix}`);
    const dst = join(outDir, `${entry.target}${suffix}.webp`);
    if (src === null) {
      missing += 1;
      continue;
    }
    convertToWebp(src, dst);
    console.log(`[import-en-screens] ${src} -> ${dst}`);
    converted += 1;
  }
}

console.log(`[import-en-screens] converted=${converted}, missing=${missing}`);
