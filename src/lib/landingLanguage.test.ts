import { describe, expect, it } from "vitest";
import {
  initialLandingLanguage,
  landingLanguageFromQuery,
  searchWithLandingLanguage,
} from "./landingLanguage";

describe("initialLandingLanguage", () => {
  it("prefers an explicit lang link over everything else", () => {
    expect(initialLandingLanguage("?lang=en", "ko", "ko-KR")).toBe("en");
    expect(initialLandingLanguage("?lang=ko", "en", "en-US")).toBe("ko");
    expect(initialLandingLanguage("?lang=EN-us", null, "ko-KR")).toBe("en");
  });

  it("uses the stored site language when the link has none", () => {
    expect(initialLandingLanguage("", "ko", "en-US")).toBe("ko");
    expect(initialLandingLanguage("?lang=fr", "en", "ko-KR")).toBe("en");
  });

  it("falls back to English for any non-Korean browser", () => {
    expect(initialLandingLanguage("", null, "ko-KR")).toBe("ko");
    expect(initialLandingLanguage("", null, "en-GB")).toBe("en");
    expect(initialLandingLanguage("", null, "de-DE")).toBe("en");
    expect(initialLandingLanguage("", null, null)).toBe("en");
  });
});

describe("landingLanguageFromQuery", () => {
  it("ignores unsupported values", () => {
    expect(landingLanguageFromQuery("?lang=ja")).toBeNull();
    expect(landingLanguageFromQuery("?lang=")).toBeNull();
    expect(landingLanguageFromQuery("")).toBeNull();
  });
});

describe("searchWithLandingLanguage", () => {
  it("sets lang and keeps other parameters", () => {
    expect(searchWithLandingLanguage("", "en")).toBe("?lang=en");
    expect(searchWithLandingLanguage("?theme=dark&lang=ko", "en")).toBe("?theme=dark&lang=en");
  });
});
