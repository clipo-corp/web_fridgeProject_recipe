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
    title: "Keep Cook · Turn what's in your fridge into tonight's recipe",
    description:
      "Keep Cook by Palmier Lab is a cooking app in 7 languages that turns what's in your fridge into recipes, filtering for allergies and diets, with an AI cooking companion. Preparing for launch.",
    locale: "en_US",
    alternateLocale: "ko_KR",
    image: `${siteUrl}/og/keepcook-og-en.png`,
    imageAlt:
      "Keep Cook by Palmier Lab: Turn what's in your fridge into tonight's recipe. 7 languages, allergy and diet aware, AI cooking companion. Preparing for launch.",
  },
  ko: {
    htmlLang: "ko",
    url: `${siteUrl}/?lang=ko`,
    title: "Keep Cook · 냉장고 속 재료가 오늘의 레시피가 됩니다",
    description:
      "Keep Cook 은 냉장고에 있는 재료로 무엇을 만들지 알려 주는 7개 언어 요리 앱입니다. 알레르기·식단에 맞지 않는 레시피는 거르고, AI 요리 도우미가 단계마다 함께합니다. 출시 준비 중.",
    locale: "ko_KR",
    alternateLocale: "en_US",
    image: `${siteUrl}/og/keepcook-og-ko.png`,
    imageAlt:
      "Keep Cook by 팔미에랩 (Palmier Lab): 냉장고 속 재료가 오늘의 레시피가 됩니다. 7개 언어, 알레르기·식단 안전, AI 요리 도우미. 출시 준비 중.",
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
export function renderSiteMetaTags(language: UiLanguage): string {
  const meta = siteMeta[language];
  const tag = (attribute: "name" | "property", key: string, value: string | number): string =>
    `<meta ${attribute}="${key}" content="${escapeAttribute(String(value))}" />`;

  return [
    metaStart,
    tag("name", "description", meta.description),
    tag("property", "og:type", "website"),
    tag("property", "og:site_name", "Keep Cook"),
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
    `<link rel="alternate" hreflang="en" href="${siteMeta.en.url}" />`,
    `<link rel="alternate" hreflang="ko" href="${siteMeta.ko.url}" />`,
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
export function switchSiteMetaLanguage(html: string, language: UiLanguage): string {
  const start = html.indexOf(metaStart);
  const end = html.indexOf(metaEnd);
  if (start < 0 || end < start) {
    throw new Error("built HTML has no site-meta block");
  }
  const swapped = html.slice(0, start) + renderSiteMetaTags(language) + html.slice(end + metaEnd.length);
  return withHtmlLang(swapped, language);
}
