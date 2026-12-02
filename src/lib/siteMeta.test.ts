import { describe, expect, it } from "vitest";
import {
  applySiteMeta,
  renderSiteMetaTags,
  siteMeta,
  switchSiteMetaLanguage,
} from "./siteMeta";

const source = `<!doctype html>
<html lang="ko">
  <head>
    <!--site-meta-->
    <meta name="robots" content="noindex, nofollow, noarchive" />
  </head>
</html>`;

function content(html: string, attribute: "name" | "property", key: string): string | null {
  const match = new RegExp(`<meta ${attribute}="${key.replace(/[.:]/g, "\\$&")}" content="([^"]*)"`).exec(html);
  return match?.[1] ?? null;
}

describe("site meta tags", () => {
  it("writes every link-preview tag the reviewers' tools read", () => {
    for (const language of ["en", "ko"] as const) {
      const html = renderSiteMetaTags(language);
      for (const key of ["description", "twitter:card", "twitter:title", "twitter:description", "twitter:image"]) {
        expect(content(html, "name", key), `${language} ${key}`).not.toBeNull();
      }
      for (const key of [
        "og:type",
        "og:title",
        "og:description",
        "og:url",
        "og:image",
        "og:image:width",
        "og:image:height",
        "og:locale",
        "og:locale:alternate",
      ]) {
        expect(content(html, "property", key), `${language} ${key}`).not.toBeNull();
      }
      expect(content(html, "name", "twitter:card")).toBe("summary_large_image");
      expect(content(html, "property", "og:image")).toMatch(/^https:\/\/keep-cook\.com\/og\/keepcook-og-(en|ko)\.png$/);
      expect(content(html, "property", "og:image:width")).toBe("1200");
      expect(content(html, "property", "og:image:height")).toBe("630");
    }
    expect(content(renderSiteMetaTags("en"), "property", "og:locale")).toBe("en_US");
    expect(content(renderSiteMetaTags("en"), "property", "og:locale:alternate")).toBe("ko_KR");
    expect(content(renderSiteMetaTags("ko"), "property", "og:locale")).toBe("ko_KR");
    expect(content(renderSiteMetaTags("ko"), "property", "og:locale:alternate")).toBe("en_US");
  });

  it("defaults the static page to English and keeps noindex", () => {
    const html = applySiteMeta(source, "en");
    expect(html).toContain('<html lang="en"');
    expect(content(html, "name", "description")).toBe(siteMeta.en.description.replace(/'/g, "'"));
    expect(html).toContain('<meta name="robots" content="noindex, nofollow, noarchive" />');
  });

  it("swaps the whole block to Korean for index.ko.html", () => {
    const ko = switchSiteMetaLanguage(applySiteMeta(source, "en"), "ko");
    expect(ko).toContain('<html lang="ko"');
    expect(content(ko, "name", "description")).toBe(siteMeta.ko.description);
    expect(ko).not.toContain(siteMeta.en.description);
    expect(ko.match(/<!--site-meta:start-->/g)).toHaveLength(1);
  });

  it("escapes attribute text", () => {
    expect(renderSiteMetaTags("en")).not.toMatch(/content="[^"]*<[^"]*"/);
    expect(renderSiteMetaTags("en")).toContain("what's in your fridge");
  });

  it("refuses an index.html without the marker", () => {
    expect(() => applySiteMeta("<html lang=\"en\"><head></head></html>", "en")).toThrow();
  });

  it("follows the copy rules: no launch claim, no user or revenue numbers", () => {
    const text = JSON.stringify(siteMeta);
    expect(text).not.toMatch(/출시\s*완료|launched|now available|downloads|\busers\b|revenue|매출|다운로드\s*수|사용자\s*수/i);
    expect(siteMeta.en.description).toMatch(/Preparing for launch/);
    expect(siteMeta.ko.description).toMatch(/출시 준비 중/);
  });
});
