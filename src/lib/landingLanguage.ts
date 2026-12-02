import type { UiLanguage } from "./languagePreference";

/**
 * Picks the introduction page language.
 * Order: explicit `?lang=` link (so reviewers can be sent the English page directly),
 * then the language the visitor chose earlier on this site, then the browser language.
 * Anything that is not Korean falls back to English: credit reviewers are mostly non-Korean.
 */
export function initialLandingLanguage(
  search: string,
  storedUiLanguage: UiLanguage | null,
  browserLanguage: string | null,
): UiLanguage {
  const fromQuery = landingLanguageFromQuery(search);
  if (fromQuery !== null) {
    return fromQuery;
  }

  if (storedUiLanguage !== null) {
    return storedUiLanguage;
  }

  return browserLanguage?.trim().toLowerCase().startsWith("ko") ? "ko" : "en";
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
