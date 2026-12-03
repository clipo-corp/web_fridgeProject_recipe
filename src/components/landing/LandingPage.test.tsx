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
    expect(html).toContain("Waste less food,");
    expect(html).toContain("starting in your fridge");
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
        expect(html).toContain("#302, 9 Macheon-ro 21-gil, Songpa-gu, Seoul, Republic of Korea");
        expect(html).toContain("Business registration no.");
        expect(html).toContain("Palmier Lab is the Seoul-based company behind KeepCook.");
        expect(html).toContain("Founder Hyunwoo Yu");
      }
      if (lang === "ko") {
        expect(html).toContain("서울특별시 송파구 마천로21길 9, 302호 (오금동)");
        expect(html).toContain("사업자등록번호");
        expect(html).toContain("서울에서 KeepCook을 만드는 회사");
        expect(html).toContain("창업자 유현우");
      }
      expect(html).toContain('href="mailto:support@keep-cook.com"');
      // Owner-given business registration number, in the About card and the footer.
      expect(html.match(/816-06-03345/g)).toHaveLength(2);
      // No postal code was given, and there is no mail-order sales report number yet.
      expect(html).not.toMatch(/우편번호|Postal code|통신판매업|Mail-order/);
    });

    it(`renders language-specific app screenshots with lazy loading (${lang})`, () => {
      const html = render(search);
      expect(html.match(/class="lp-screen"/g)).toHaveLength(5);
      expect(html).not.toContain("lp-phone--placeholder");
      expect(html.match(/loading="lazy"/g)).toHaveLength(5);
      if (lang === "ko") {
        expect(html).toContain('src="/landing/fridge-ko.webp"');
        expect(html).not.toContain("-en.webp");
      } else {
        expect(html).toContain('src="/landing/fridge-en.webp"');
        expect(html).toContain('src="/landing/recipe-en.webp"');
        expect(html).toContain('src="/landing/allergy-warning-en.webp"');
        expect(html).toContain('src="/landing/assistant-en.webp"');
        expect(html).toContain('src="/landing/cooking-en.webp"');
        expect(html).not.toContain("-ko.webp");
      }
    });

    it(`links the website privacy notice and keeps app terms and sign-up closed (${lang})`, () => {
      const html = render(search);
      expect(html).not.toMatch(/<form|data-netlify|launch-waitlist/);
      expect(html).toContain("lp-status__contact");
      expect(html).toContain(`href="/privacy${lang === "ko" ? "?lang=ko" : ""}"`);
      expect(html).toContain(lang === "ko" ? "앱 이용약관은 출시 때 공개합니다." : "We will publish the app terms of service at launch.");
      expect(html).not.toMatch(/href="\/terms/);
    });
  }

  for (const [lang, search] of [
    ["ko", "?lang=ko"],
    ["en", "?lang=en"],
  ] as const) {
    it(`renders finished and readable before any scroll motion runs (${lang})`, () => {
      const html = render(search);
      // Motion is switched on in the browser only; the server markup is the static page.
      expect(html).not.toMatch(/data-motion|data-in=|data-count-state|style="[^"]*opacity/);
      // Fact values are real text; the count-up layer is empty and hidden from screen readers.
      const values = [...html.matchAll(/<span class="lp-count__final">([^<]+)<\/span>/g)].map((m) => m[1]);
      expect(values).toEqual(lang === "ko" ? ["7개", "28가지"] : ["7", "28"]);
      expect(html.match(/<span class="lp-count__live" aria-hidden="true"><\/span>/g)).toHaveLength(2);
      // Decorative motion pieces stay out of the accessibility tree.
      expect(html).toMatch(/<div class="lp-backdrop" aria-hidden="true">/);
      expect(html).toMatch(/<div class="lp-screens__track" aria-hidden="true"/);
      // Mission waste counter renders static verified estimates before motion runs.
      expect(html).toContain("UNEP");
      expect(html).toContain("https://www.unep.org/resources/publication/food-waste-index-report-2024");
      expect(html).not.toContain('data-live="true"');
      // Reading order: hero -> mission -> method -> features -> screens -> languages -> safety -> status -> about.
      const headings = [...html.matchAll(/<h([12]) id="(lp-[a-z]+-title)"/g)].map((m) => m[2]);
      expect(headings).toEqual([
        "lp-hero-title",
        "lp-mission-title",
        "lp-method-title",
        "lp-features-title",
        "lp-screens-title",
        "lp-languages-title",
        "lp-safety-title",
        "lp-status-title",
        "lp-about-title",
      ]);
    });

    it(`fills the timeline only up to the current step (${lang})`, () => {
      const html = render(search);
      expect(html.match(/lp-step__face--on/g)).toHaveLength(1);
      // The rail into the future store release stays empty.
      expect(html).not.toContain('class="lp-step__fill"');
    });
  }
});
