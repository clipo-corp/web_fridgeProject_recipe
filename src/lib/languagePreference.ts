import { z } from "zod";
import { apiBaseUrl } from "./runtimeConfig";
import {
  defaultDisplayLanguages,
  firstSupportedDisplayLanguage,
  knownDisplayLanguage,
  normalizeDisplayLanguage,
  normalizedSupportedDisplayLanguages,
  readStoredDisplayLanguage,
  type DisplayLanguage,
} from "./languageStorage";

export {
  displayLanguageStorageKey,
  displayLanguageToUiLanguage,
  languageSourceStorageKey,
  normalizeDisplayLanguage,
  normalizedSupportedDisplayLanguages,
  readStoredDisplayLanguage,
  uiLanguageToDisplayLanguage,
  writeDisplayLanguage,
  type DisplayLanguage,
  type LanguageSource,
  type UiLanguage,
} from "./languageStorage";

export type LocalizationBootstrap = {
  readonly supportedLanguages: readonly string[];
  readonly countryCode: string | null;
  readonly defaultLanguage: string | null;
};

const localizationBootstrapSchema = z.object({
  supportedLanguages: z.array(z.string()).optional(),
  countryCode: z.string().nullable().optional(),
  defaultLanguage: z.string().nullable().optional(),
});

const wrappedLocalizationBootstrapSchema = z.object({
  success: z.boolean().optional(),
  data: localizationBootstrapSchema.optional(),
});

export function currentRequestDisplayLanguage(): DisplayLanguage {
  return readStoredDisplayLanguage() ?? fallbackDisplayLanguage();
}

export function fallbackDisplayLanguage(): DisplayLanguage {
  const navigatorLanguage =
    typeof navigator === "undefined" ? null : normalizeDisplayLanguage(navigator.language);
  return navigatorLanguage ?? "ko-KR";
}

export function resolveBootstrapDisplayLanguage(
  bootstrap: LocalizationBootstrap | null,
  browserLanguage: string | null,
): DisplayLanguage {
  if (bootstrap !== null) {
    const supported = normalizedSupportedDisplayLanguages(bootstrap.supportedLanguages);
    const fromDefault = normalizeDisplayLanguage(bootstrap.defaultLanguage, supported);
    if (fromDefault !== null) {
      return fromDefault;
    }

    const fromCountry = displayLanguageForCountryCode(bootstrap.countryCode, supported);
    if (fromCountry !== null) {
      return fromCountry;
    }
  }

  return normalizeDisplayLanguage(browserLanguage) ?? "ko-KR";
}

export async function fetchLocalizationBootstrap(): Promise<LocalizationBootstrap | null> {
  try {
    const response = await fetch(`${apiBaseUrl}/api/public/localization/bootstrap`, {
      credentials: "omit",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      return null;
    }

    return parseLocalizationBootstrap(await response.json());
  } catch (error) {
    if (error instanceof Error) {
      return null;
    }
    throw error;
  }
}

function parseLocalizationBootstrap(payload: unknown): LocalizationBootstrap | null {
  const direct = localizationBootstrapSchema.safeParse(payload);
  if (direct.success) {
    return toLocalizationBootstrap(direct.data);
  }

  const wrapped = wrappedLocalizationBootstrapSchema.safeParse(payload);
  if (wrapped.success && wrapped.data.data !== undefined) {
    return toLocalizationBootstrap(wrapped.data.data);
  }

  return null;
}

function toLocalizationBootstrap(
  payload: z.infer<typeof localizationBootstrapSchema>,
): LocalizationBootstrap {
  return {
    supportedLanguages: payload.supportedLanguages ?? defaultDisplayLanguages,
    countryCode: payload.countryCode ?? null,
    defaultLanguage: payload.defaultLanguage ?? null,
  };
}

function displayLanguageForCountryCode(
  countryCode: string | null,
  supportedLanguages: readonly string[],
): DisplayLanguage | null {
  const code = countryCode?.trim().toUpperCase();
  if (code === undefined || code.length === 0) {
    return null;
  }

  return normalizeDisplayLanguage(code === "KR" ? "ko-KR" : "en-US", supportedLanguages);
}

