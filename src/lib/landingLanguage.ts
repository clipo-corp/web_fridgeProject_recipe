import type { UiLanguage } from "./languageStorage";

/**
 * Picks the site language. English is the primary language (startup-credit reviewers read
 * English; owner decision 2026-12-03): a first-time visitor sees English whatever the browser
 * language. Korean comes from an explicit `?lang=ko` link or from the visitor's own earlier
 * choice (the language switch), which is remembered.
 */
export function initialLandingLanguage(search: string, rememberedChoice: UiLanguage | null): UiLanguage {
  return landingLanguageFromQuery(search) ?? rememberedChoice ?? "en";
}

export function landingLanguageFromQuery(search: string): UiLanguage | null {
  const value = new URLSearchParams(search).get("lang")?.trim().toLowerCase() ?? "";
  if (value === "ko" || value.startsWith("ko-")) {
    return "ko";
  }
  if (value === "en" || value.startsWith("en-")) {
    return "en";
  }
  return null;
}

/** Returns `search` with `lang` set, keeping the other query parameters. */
export function searchWithLandingLanguage(search: string, language: UiLanguage): string {
  const params = new URLSearchParams(search);
  params.set("lang", language);
  return `?${params.toString()}`;
}
