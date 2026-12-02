import type { ReleaseFlags } from "./releaseFlags";
import { siteUrl } from "./siteMeta";

/** Paths that render the pre-launch card in every release until they get real content. */
export const closedPaths = [
  "/recipe-catalog",
  "/recipe-catalog/*",
  "/install",
  "/app-download",
  "/support",
  "/help",
] as const;

/** Policy pages: real pages in release B, pre-launch card before that. */
export const legalPaths = ["/privacy", "/privacy-policy", "/terms", "/terms-of-service"] as const;

export function noindexPaths(flags: ReleaseFlags): readonly string[] {
  return flags.legalPages ? [...closedPaths] : [...closedPaths, ...legalPaths];
}

/** Netlify `_headers`: noindex for every path that shows the pre-launch card. */
export function renderHeadersFile(flags: ReleaseFlags): string {
  const lines = [
    "# Generated at build time from src/lib/releaseFlags.ts (src/lib/sitePublishing.ts).",
    "# Pages behind the pre-launch card stay out of search results.",
  ];
  for (const path of noindexPaths(flags)) {
    lines.push(path, "  X-Robots-Tag: noindex, nofollow");
  }
  return `${lines.join("\n")}\n`;
}

type SitemapEntry = { readonly en: string; readonly ko: string };

export function sitemapEntries(flags: ReleaseFlags): readonly SitemapEntry[] {
  const entries: SitemapEntry[] = [{ en: `${siteUrl}/`, ko: `${siteUrl}/?lang=ko` }];
  if (flags.legalPages) {
    entries.push(
      { en: `${siteUrl}/privacy`, ko: `${siteUrl}/privacy?lang=ko` },
      { en: `${siteUrl}/terms`, ko: `${siteUrl}/terms?lang=ko` },
    );
  }
  return entries;
}

/** sitemap.xml with every public URL in both languages and their hreflang pairs. */
export function renderSitemap(flags: ReleaseFlags, lastmod: string): string {
  const url = (loc: string, entry: SitemapEntry): string =>
    [
      "  <url>",
      `    <loc>${loc}</loc>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${entry.en}" />`,
      `    <xhtml:link rel="alternate" hreflang="ko" href="${entry.ko}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${entry.en}" />`,
      `    <lastmod>${lastmod}</lastmod>`,
      "  </url>",
    ].join("\n");
  const body = sitemapEntries(flags).flatMap((entry) => [url(entry.en, entry), url(entry.ko, entry)]);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...body,
    "</urlset>",
    "",
  ].join("\n");
}

const formStart = "<!--waitlist-form:start-->";
const formEnd = "<!--waitlist-form:end-->";

/**
 * Keeps or removes the hidden Netlify Forms copy in index.html. With the sign-up off there is
 * no form for Netlify to detect, so nothing can be submitted.
 */
export function applyWaitlistForm(html: string, flags: ReleaseFlags): string {
  const start = html.indexOf(formStart);
  const end = html.indexOf(formEnd);
  if (start < 0 || end < start) {
    throw new Error("index.html is missing the waitlist-form markers");
  }
  if (flags.launchWaitlist) {
    return html.replace(formStart, "").replace(formEnd, "");
  }
  return html.slice(0, start) + html.slice(end + formEnd.length);
}
