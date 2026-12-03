import { websitePrivacy } from "./websitePrivacy";
import type { UiLanguage } from "./languageStorage";

/**
 * Link-preview metadata (description, Open Graph, Twitter card) for the introduction page.
 *
 * Crawlers that build link previews do not run JavaScript, so these tags are written into the
 * static HTML at build time (see `vite.config.ts`):
 * - `dist/index.html` carries the English tags. English is the default because the main
 *   audience right now is startup-credit reviewers, and it is also the safe fallback.
 * - `dist/index.ko.html` carries the Korean tags. `public/_redirects` serves it for
 *   `/?lang=ko`, so a Korean link shows a Korean card. `/?lang=en` and `/` get English.
 * Copy follows the credits fact sheet: no user, download or revenue numbers, no "launched".
 */

export const siteUrl = "https://keep-cook.com";

export type SiteMeta = {
  readonly htmlLang: UiLanguage;
  readonly url: string;
  readonly title: string;
  readonly description: string;
  readonly locale: string;
  readonly alternateLocale: string;
  readonly image: string;
  readonly imageAlt: string;
};

export const ogImageSize = { width: 1200, height: 630 } as const;

export const siteMeta: Readonly<Record<UiLanguage, SiteMeta>> = {
  en: {
    htmlLang: "en",
    url: `${siteUrl}/`,
    title: "KeepCook · Waste less food, starting in your fridge",
    description:
      "KeepCook by Palmier Lab helps cut household food waste: manage what's in your fridge, turn ingredients you already have into recipes in 7 languages, filter for allergies and diets, and cook with an AI companion. Preparing for launch.",
    locale: "en_US",
    alternateLocale: "ko_KR",
    image: `${siteUrl}/og/keepcook-og-en.png`,
    imageAlt:
      "KeepCook by Palmier Lab: Waste less food, starting in your fridge. Fridge management, 7 languages, allergy and diet aware, AI cooking companion. Preparing for launch.",
  },
  ko: {
    htmlLang: "ko",
    url: `${siteUrl}/?lang=ko`,
    title: "KeepCook · 집에서 버려지는 음식을 냉장고에서부터 줄입니다",
    description:
      "KeepCook은 집에서 버려지는 음식을 줄이기 위해 만든 7개 언어 냉장고 관리·레시피 앱입니다. 냉장고 재료와 보관 기한을 관리하고 있는 재료로 만들 레시피를 찾으며, 알레르기·식단 확인과 AI 요리 도우미를 함께 제공합니다. 출시 준비 중.",
    locale: "ko_KR",
    alternateLocale: "en_US",
    image: `${siteUrl}/og/keepcook-og-ko.png`,
    imageAlt:
      "KeepCook by 팔미에랩 (Palmier Lab): 집에서 버려지는 음식을 냉장고에서부터 줄입니다. 냉장고 관리, 7개 언어, 알레르기·식단 확인, AI 요리 도우미. 출시 준비 중.",
  },
};

const metaStart = "<!--site-meta:start-->";
const metaEnd = "<!--site-meta:end-->";
const metaMarker = "<!--site-meta-->";

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** The `<head>` tags for one language, wrapped in start/end markers so they can be swapped. */
export function renderSiteMetaTags(language: UiLanguage, page: "home" | "privacy" = "home"): string {
  const path = page === "privacy" ? "/privacy" : "/";
  const enUrl = siteUrl + path;
  const koUrl = enUrl + "?lang=ko";
  const meta = page === "home" ? siteMeta[language] : {
    ...siteMeta[language],
    url: language === "ko" ? koUrl : enUrl,
    title: `${websitePrivacy[language].title} · KeepCook`,
    description: websitePrivacy[language].description,
  };
  const tag = (attribute: "name" | "property", key: string, value: string | number): string =>
    `<meta ${attribute}="${key}" content="${escapeAttribute(String(value))}" />`;

  return [
    metaStart,
    tag("name", "description", meta.description),
    tag("property", "og:type", "website"),
    tag("property", "og:site_name", "KeepCook"),
    tag("property", "og:title", meta.title),
    tag("property", "og:description", meta.description),
    tag("property", "og:url", meta.url),
    tag("property", "og:locale", meta.locale),
    tag("property", "og:locale:alternate", meta.alternateLocale),
    tag("property", "og:image", meta.image),
    tag("property", "og:image:type", "image/png"),
    tag("property", "og:image:width", ogImageSize.width),
    tag("property", "og:image:height", ogImageSize.height),
    tag("property", "og:image:alt", meta.imageAlt),
    tag("name", "twitter:card", "summary_large_image"),
    tag("name", "twitter:title", meta.title),
    tag("name", "twitter:description", meta.description),
    tag("name", "twitter:image", meta.image),
    tag("name", "twitter:image:alt", meta.imageAlt),
    `<link rel="canonical" href="${meta.url}" />`,
    `<link rel="alternate" hreflang="en" href="${enUrl}" />`,
    `<link rel="alternate" hreflang="ko" href="${koUrl}" />`,
    metaEnd,
  ].join("\n    ");
}

function withHtmlLang(html: string, language: UiLanguage): string {
  return html.replace(/<html lang="[^"]*"/, `<html lang="${siteMeta[language].htmlLang}"`);
}

/** Fills the `<!--site-meta-->` marker of the source index.html. */
export function applySiteMeta(html: string, language: UiLanguage): string {
  if (!html.includes(metaMarker)) {
    throw new Error("index.html is missing the <!--site-meta--> marker");
  }
  return withHtmlLang(html.replace(metaMarker, renderSiteMetaTags(language)), language);
}

/** Swaps an already-filled tag block (built HTML) to another language. */
export function switchSiteMetaLanguage(html: string, language: UiLanguage, page: "home" | "privacy" = "home"): string {
  const start = html.indexOf(metaStart);
  const end = html.indexOf(metaEnd);
  if (start < 0 || end < start) {
    throw new Error("built HTML has no site-meta block");
  }
  const swapped = html.slice(0, start) + renderSiteMetaTags(language, page) + html.slice(end + metaEnd.length);
  const titled = page === "privacy"
    ? swapped.replace(/<title>[^<]*<\/title>/, `<title>${websitePrivacy[language].title} · KeepCook</title>`)
    : swapped;
  return withHtmlLang(titled, language);
}
