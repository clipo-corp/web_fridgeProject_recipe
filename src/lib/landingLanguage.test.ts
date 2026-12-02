import { describe, expect, it } from "vitest";
import {
  initialLandingLanguage,
  landingLanguageFromQuery,
  searchWithLandingLanguage,
} from "./landingLanguage";

describe("initialLandingLanguage", () => {
  it("prefers an explicit lang link over a remembered choice", () => {
    expect(initialLandingLanguage("?lang=en", "ko")).toBe("en");
    expect(initialLandingLanguage("?lang=ko", "en")).toBe("ko");
    expect(initialLandingLanguage("?lang=EN-us", null)).toBe("en");
  });

  it("keeps the visitor's own earlier choice", () => {
    expect(initialLandingLanguage("", "ko")).toBe("ko");
    expect(initialLandingLanguage("?lang=fr", "ko")).toBe("ko");
  });

  it("defaults to English for a first-time visitor, whatever the browser language", () => {
    expect(initialLandingLanguage("", null)).toBe("en");
    expect(initialLandingLanguage("?lang=ja", null)).toBe("en");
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
