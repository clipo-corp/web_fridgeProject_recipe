// Builds the public site into a temp folder and checks the static link-preview setup:
// English tags in index.html, Korean tags in index.ko.html, the /?lang=ko rewrite above the
// SPA fallback, 1200×630 preview images, preview bots allowed while search engines stay out.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { beforeAll, describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let outDir = "";

const read = (name) => readFileSync(join(outDir, name), "utf8");
const metaContent = (html, attribute, key) =>
  new RegExp(`<meta ${attribute}="${key.replace(/[.:]/g, "\\$&")}" content="([^"]*)"`).exec(html)?.[1] ?? null;

function pngSize(file) {
  const buffer = readFileSync(file);
  expect(buffer.subarray(1, 4).toString("ascii")).toBe("PNG");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

beforeAll(async () => {
  outDir = mkdtempSync(join(tmpdir(), "kc-meta-"));
  await build({ root, configFile: join(root, "vite.config.ts"), logLevel: "silent", build: { outDir, emptyOutDir: true } });
}, 120_000);

describe("static link-preview tags in the build", () => {
  it("serves English by default and Korean in index.ko.html", () => {
    const en = read("index.html");
    const ko = read("index.ko.html");
    expect(en).toContain('<html lang="en"');
    expect(ko).toContain('<html lang="ko"');
    expect(metaContent(en, "property", "og:locale")).toBe("en_US");
    expect(metaContent(ko, "property", "og:locale")).toBe("ko_KR");
    expect(metaContent(en, "name", "description")).toMatch(/cooking app in 7 languages/);
    expect(metaContent(ko, "name", "description")).toMatch(/7개 언어 요리 앱/);
    for (const html of [en, ko]) {
      expect(metaContent(html, "name", "twitter:card")).toBe("summary_large_image");
      expect(metaContent(html, "property", "og:type")).toBe("website");
      expect(metaContent(html, "name", "robots")).toBe("noindex, nofollow, noarchive");
      // Both pages load the same built app.
      expect(html).toMatch(/<script type="module" crossorigin src="\/assets\/index-[^"]+\.js"><\/script>/);
    }
  });

  it("ships 1200×630 preview images at the paths the tags point to", () => {
    for (const html of [read("index.html"), read("index.ko.html")]) {
      const url = metaContent(html, "property", "og:image");
      expect(url).toMatch(/^https:\/\/keep-cook\.com\//);
      const path = new URL(url).pathname;
      expect(pngSize(join(outDir, path))).toEqual({ width: 1200, height: 630 });
    }
  });

  it("rewrites /?lang=ko to the Korean page before the SPA fallback", () => {
    const rules = read("_redirects")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith("#"));
    expect(rules[0]?.split(/\s+/)).toEqual(["/", "lang=ko", "/index.ko.html", "200!"]);
    expect(rules.at(-1)?.split(/\s+/)).toEqual(["/*", "/index.html", "200"]);
  });

  it("lets link-preview bots in but keeps every other crawler out", () => {
    const robots = read("robots.txt");
    const groups = robots.split(/\n\s*\n/).map((group) => group.replace(/^#.*$/gm, "").trim());
    const previewGroup = groups.find((group) => /User-agent: Twitterbot/.test(group));
    expect(previewGroup).toMatch(/Allow: \/$/m);
    for (const bot of ["Twitterbot", "facebookexternalhit", "LinkedInBot", "Slackbot", "kakaotalk-scrap"]) {
      expect(previewGroup).toContain(`User-agent: ${bot}`);
    }
    expect(previewGroup).not.toMatch(/Googlebot|Bingbot|\*/);
    expect(groups.at(-1)).toBe("User-agent: *\nDisallow: /");
  });
});
