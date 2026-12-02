import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "../../lib/theme";
import { LandingPage } from "./LandingPage";

function render(search: string): string {
  const storage = new Map<string, string>();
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

  for (const [lang, search] of [
    ["ko", "?lang=ko"],
    ["en", "?lang=en"],
  ] as const) {
    it(`shows confirmed facts only (${lang})`, () => {
      const html = render(search);
      expect(html).not.toMatch(/［|TO CONFIRM|확정 필요/);
      expect(html).toContain("유현우");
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
