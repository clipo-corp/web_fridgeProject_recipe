import { describe, expect, it } from "vitest";
import { releaseFlags } from "./releaseFlags";
import {
  applyWaitlistForm,
  noindexPaths,
  renderHeadersFile,
  renderSitemap,
  sitemapEntries,
} from "./sitePublishing";

const releaseA = { legalPages: false, launchWaitlist: false } as const;
const releaseB = { legalPages: true, launchWaitlist: true } as const;
const html = `<body><div id="root"></div>\n<!--waitlist-form:start--><form name="launch-waitlist" data-netlify="true" hidden></form><!--waitlist-form:end-->\n</body>`;

describe("site publishing per release", () => {
  it("is release A right now: legal pages and the sign-up are off", () => {
    expect(releaseFlags).toEqual(releaseA);
  });

  it("indexes the website privacy notice and keeps app terms closed until release B", () => {
    expect(noindexPaths(releaseA)).toEqual(expect.arrayContaining(["/terms", "/install", "/recipe-catalog/*"]));
    expect(noindexPaths(releaseB)).not.toContain("/privacy");
    expect(noindexPaths(releaseB)).toEqual(expect.arrayContaining(["/install", "/recipe-catalog", "/support"]));
    expect(renderHeadersFile(releaseA)).not.toContain("/privacy\n  X-Robots-Tag: noindex, nofollow");
  });

  it("lists only public URLs in the sitemap, each language as its own entry", () => {
    expect(sitemapEntries(releaseA).map((entry) => entry.en)).toEqual(["https://keep-cook.com/", "https://keep-cook.com/privacy"]);
    const b = renderSitemap(releaseB, "2026-12-03");
    const locs = [...b.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(locs).toEqual([
      "https://keep-cook.com/",
      "https://keep-cook.com/?lang=ko",
      "https://keep-cook.com/privacy",
      "https://keep-cook.com/privacy?lang=ko",
      "https://keep-cook.com/terms",
      "https://keep-cook.com/terms?lang=ko",
    ]);
    expect(renderSitemap(releaseA, "2026-12-03")).not.toMatch(/terms/);
  });

  it("removes the hidden Netlify form when the sign-up is off and keeps it when on", () => {
    expect(applyWaitlistForm(html, releaseA)).not.toContain("launch-waitlist");
    expect(applyWaitlistForm(html, releaseA)).not.toContain("data-netlify");
    expect(applyWaitlistForm(html, releaseB)).toContain('<form name="launch-waitlist" data-netlify="true" hidden></form>');
    expect(applyWaitlistForm(html, releaseB)).not.toContain("waitlist-form:");
    expect(() => applyWaitlistForm("<body></body>", releaseA)).toThrow();
  });
});
