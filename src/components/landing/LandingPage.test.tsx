import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "../../lib/theme";
import { LandingPage } from "./LandingPage";

function render(search: string, stored: Record<string, string> = {}): string {
  const storage = new Map<string, string>(Object.entries(stored));
  vi.stubGlobal("window", {
    location: { search, pathname: "/", hash: "" },
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => void storage.set(key, value),
    },
  });
  return renderToStaticMarkup(
    <ThemeProvider>
      <LandingPage />
    </ThemeProvider>,
  );
}

describe("introduction page, release A", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("opens in English for a first-time visitor", () => {
    const html = render("");
    expect(html).toContain('lang="en"');
    expect(html).toContain("Turn what&#x27;s in your fridge");
  });

  it("ignores an auto-detected Korean value but keeps a chosen one", () => {
    expect(render("", { language: "ko-KR", languageSource: "auto" })).toContain('<div class="lp" lang="en"');
    expect(render("", { language: "ko-KR", languageSource: "manual" })).toContain('<div class="lp" lang="ko"');
  });

  for (const [lang, search] of [
    ["ko", "?lang=ko"],
    ["en", "?lang=en"],
  ] as const) {
    it(`shows confirmed facts only (${lang})`, () => {
      const html = render(search);
      expect(html).not.toMatch(/［|TO CONFIRM|확정 필요/);
      if (lang === "ko") {
        expect(html).toContain("유현우");
      } else {
        // Owner-given English spelling; the Korean form is not used on the English page.
        expect(html).toContain("Representative");
        expect(html).toContain("Hyunwoo Yu");
        expect(html).not.toContain("유현우");
        expect(html).toContain("Palmier Lab (팔미에랩)");
        expect(html).toContain("Songpa-gu, Seoul, Republic of Korea");
      }
      expect(html).toContain('href="mailto:support@keep-cook.com"');
      // No business number row while it is unknown.
      expect(html).not.toMatch(/사업자등록번호|Business registration/);
    });

    it(`shows only real app screenshots, no empty slot (${lang})`, () => {
      const html = render(search);
      expect(html.match(/class="lp-screen"/g)).toHaveLength(4);
      expect(html).not.toContain("lp-phone--placeholder");
    });

    it(`has no sign-up form and no policy links while they are off (${lang})`, () => {
      const html = render(search);
      expect(html).not.toMatch(/<form|data-netlify|launch-waitlist/);
      expect(html).toContain("lp-status__contact");
      expect(html).not.toMatch(/href="\/(privacy|terms)/);
    });
  }
});
