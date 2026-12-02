/**
 * Display-language storage shared by the introduction page and the recipe pages.
 * Kept free of network code on purpose: the public introduction imports only this module,
 * so the API client (`runtimeConfig`) never ends up in its bundle.
 */
export const displayLanguageStorageKey = "language";
export const languageSourceStorageKey = "languageSource";

const legacyLanguageStorageKey = "fk-lang";
export const defaultDisplayLanguages = ["ko-KR", "en-US"] as const;

export type DisplayLanguage = (typeof defaultDisplayLanguages)[number];
export type UiLanguage = "ko" | "en";
export type LanguageSource = "auto" | "manual";

type LanguageStorage = Pick<Storage, "getItem" | "setItem">;

export function displayLanguageToUiLanguage(displayLanguage: DisplayLanguage): UiLanguage {
  return displayLanguage === "ko-KR" ? "ko" : "en";
}

export function uiLanguageToDisplayLanguage(language: UiLanguage): DisplayLanguage {
  return language === "ko" ? "ko-KR" : "en-US";
}

export function normalizeDisplayLanguage(
  value: string | null | undefined,
  supportedLanguages: readonly string[] = defaultDisplayLanguages,
): DisplayLanguage | null {
  const known = knownDisplayLanguage(value);
  if (known === null) {
    return null;
  }

  const supported = normalizedSupportedDisplayLanguages(supportedLanguages);
  return supported.includes(known) ? known : firstSupportedDisplayLanguage(supported);
}

export function normalizedSupportedDisplayLanguages(
  supportedLanguages: readonly string[] = defaultDisplayLanguages,
): readonly DisplayLanguage[] {
  const languages: DisplayLanguage[] = [];

  for (const language of supportedLanguages) {
    const known = knownDisplayLanguage(language);
    if (known !== null && !languages.includes(known)) {
      languages.push(known);
    }
  }

  return languages.length > 0 ? languages : defaultDisplayLanguages;
}

export function readStoredDisplayLanguage(
  storage: LanguageStorage | null = browserStorage(),
): DisplayLanguage | null {
  if (storage === null) {
    return null;
  }

  const stored = normalizeDisplayLanguage(storage.getItem(displayLanguageStorageKey));
  if (stored !== null) {
    return stored;
  }

  const legacy = normalizeDisplayLanguage(storage.getItem(legacyLanguageStorageKey));
  if (legacy !== null) {
    writeDisplayLanguage(legacy, "auto", storage);
    return legacy;
  }

  return null;
}

export function writeDisplayLanguage(
  displayLanguage: DisplayLanguage,
  source: LanguageSource,
  storage: LanguageStorage | null = browserStorage(),
): void {
  if (storage === null) {
    return;
  }

  storage.setItem(displayLanguageStorageKey, displayLanguage);
  storage.setItem(languageSourceStorageKey, source);
}

export function firstSupportedDisplayLanguage(supportedLanguages: readonly DisplayLanguage[]): DisplayLanguage {
  for (const language of supportedLanguages) {
    return language;
  }

  return "ko-KR";
}

export function knownDisplayLanguage(value: string | null | undefined): DisplayLanguage | null {
  const normalized = value?.trim().replace("_", "-").toLowerCase();
  if (normalized === "ko" || normalized === "ko-kr") {
    return "ko-KR";
  }
  if (normalized === "en" || normalized === "en-us") {
    return "en-US";
  }
  return null;
}

function browserStorage(): LanguageStorage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}
