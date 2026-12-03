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
    expect(metaContent(en, "name", "description")).toMatch(/household food waste.*7 languages/);
    expect(metaContent(ko, "name", "description")).toMatch(/버려지는 음식을 줄이기.*7개 언어/);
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

  it("ships both complete homepage bodies before JavaScript runs", () => {
    for (const [filename, lang, heading, notice] of [
      ["index.html", "en", "Waste less food,", "Always check the ingredients on the package."],
      ["index.ko.html", "ko", "집에서 버려지는 음식을", "포장지의 원재료를 직접 확인하세요."],
    ]) {
      const html = read(filename);
      expect(html).toContain(`<div class="lp" lang="${lang}"`);
      expect(html).toContain(heading);
      expect(html).toContain(notice);
      const switchTarget = lang === "en" ? "index.ko.html?lang=ko" : "index.html?lang=en";
      expect(html).toContain(`href="/${switchTarget}"`);
      if (lang === "ko") {
        expect(html).toContain('class="lp-brand" href="/index.ko.html?lang=ko"');
      }
      expect(html).toContain('<footer');
      expect(html).not.toContain('data-motion=');
    }
    expect(read("app.html")).not.toContain('id="lp-hero-title"');
  });

  it("serves the bilingual website notice with its own metadata and no app terms or forms", () => {
    for (const [file, title, suffix] of [
      ["index.html", "Website privacy notice", ""],
      ["index.ko.html", "웹사이트 개인정보 안내", "?lang=ko"],
    ]) {
      const html = read("privacy/" + file);
      expect(html).toContain(`<title>${title} · KeepCook</title>`);
      expect(html).toContain(`href="https://keep-cook.com/privacy${suffix}"`);
      expect(html).toContain(title + "</h1>");
      for (const fact of ["Netlify", "Cloudflare", "816-06-03345", "mailto:support@keep-cook.com", "2026-12-03"]) {
        expect(html).toContain(fact);
      }
      expect(html).not.toMatch(/noindex|<form|href="\/terms|Google Workspace/);
      expect(read(file)).toContain(`href="/privacy${suffix}"`);
    }
    expect(read("_redirects")).toContain("/privacy lang=ko /privacy/index.ko.html 200!");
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
    expect(rules.at(-1)?.split(/\s+/)).toEqual(["/*", "/app.html", "200"]);
  });

  it("gives each language its own canonical URL", () => {
    expect(read("index.html")).toContain('<link rel="canonical" href="https://keep-cook.com/" />');
    expect(read("index.ko.html")).toContain('<link rel="canonical" href="https://keep-cook.com/?lang=ko" />');
    for (const html of [read("index.html"), read("index.ko.html")]) {
      expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    }
  });

  it("allows crawling and points to the sitemap of public pages only", () => {
    const robots = read("robots.txt").replace(/^#.*$/gm, "").trim();
    expect(robots).toBe("User-agent: *\nAllow: /\n\nSitemap: https://keep-cook.com/sitemap.xml");
    const sitemap = read("sitemap.xml");
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    // Public website pages only.
    expect(locs).toEqual(["https://keep-cook.com/", "https://keep-cook.com/?lang=ko", "https://keep-cook.com/privacy", "https://keep-cook.com/privacy?lang=ko"]);
    expect(sitemap).not.toMatch(/recipe-catalog|install|support|terms/);
  });

  it("sends noindex for every page behind the pre-launch card, from the built _headers", () => {
    const headers = read("_headers");
    const paths = [...headers.matchAll(/^(\/\S*)\n {2}X-Robots-Tag: noindex, nofollow$/gm)].map((match) => match[1]);
    expect(paths.sort()).toEqual(
      [
        "/app-download",
        "/help",
        "/install",
        "/recipe-catalog",
        "/recipe-catalog/*",
        "/support",
        "/terms",
        "/terms-of-service",
      ].sort(),
    );
    expect(headers).not.toMatch(/^\/\s*$|^\/\*\s*$/m);
    // netlify.toml no longer sets X-Robots-Tag itself (comments may mention it).
    expect(readFileSync(join(root, "netlify.toml"), "utf8")).not.toMatch(/^\s*X-Robots-Tag\s*=/m);
  });

  it("ships no Netlify form while the sign-up is off", () => {
    for (const html of [read("index.html"), read("index.ko.html")]) {
      expect(html).not.toMatch(/launch-waitlist|data-netlify|netlify-honeypot|waitlist-form:/);
    }
  });
});
