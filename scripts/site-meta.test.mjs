// Builds the public site into a temp folder and checks the static link-preview and search
// setup: English tags in index.html, Korean tags in index.ko.html, the /?lang=ko rewrite above
// the SPA fallback, 1200×630 preview images, indexing allowed for the public pages with a
// sitemap and per-language canonical, noindex only for pages behind the pre-launch card, and
// the hidden Netlify Forms copy of the launch-news form.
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
      // Public pages may be indexed now: no robots meta in the static HTML.
      expect(metaContent(html, "name", "robots")).toBeNull();
      expect(html).not.toMatch(/Palmeir/i);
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

  it("gives each language its own canonical URL", () => {
    expect(read("index.html")).toContain('<link rel="canonical" href="https://keep-cook.com/" />');
    expect(read("index.ko.html")).toContain('<link rel="canonical" href="https://keep-cook.com/?lang=ko" />');
    for (const html of [read("index.html"), read("index.ko.html")]) {
      expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    }
  });

  it("allows crawling and points to the sitemap", () => {
    const robots = read("robots.txt").replace(/^#.*$/gm, "").trim();
    expect(robots).toBe("User-agent: *\nAllow: /\n\nSitemap: https://keep-cook.com/sitemap.xml");
    const sitemap = read("sitemap.xml");
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(locs).toEqual([
      "https://keep-cook.com/",
      "https://keep-cook.com/?lang=ko",
      "https://keep-cook.com/privacy",
      "https://keep-cook.com/terms",
    ]);
    expect(sitemap).not.toMatch(/recipe-catalog|install|support/);
  });

  it("sends noindex only for pages still behind the pre-launch card", () => {
    const toml = readFileSync(join(root, "netlify.toml"), "utf8");
    const headerPaths = [...toml.matchAll(/for = "([^"]+)"\s*\n\s*\[headers\.values\]\s*\n\s*X-Robots-Tag = "noindex, nofollow"/g)].map(
      (match) => match[1],
    );
    expect(headerPaths.sort()).toEqual(
      ["/app-download", "/help", "/install", "/recipe-catalog", "/recipe-catalog/*", "/support"].sort(),
    );
    expect(toml).not.toMatch(/for = "\/\*"[\s\S]*?X-Robots-Tag/);
  });

  it("ships the hidden Netlify Forms copy of the launch-news form", () => {
    for (const html of [read("index.html"), read("index.ko.html")]) {
      const form = /<form name="launch-waitlist" data-netlify="true" netlify-honeypot="bot-field" hidden>([\s\S]*?)<\/form>/.exec(html);
      expect(form).not.toBeNull();
      const names = [...(form?.[1] ?? "").matchAll(/name="([^"]+)"/g)].map((match) => match[1]).sort();
      expect(names).toEqual(["bot-field", "consent", "consent-version", "email", "lang"]);
    }
  });
});
