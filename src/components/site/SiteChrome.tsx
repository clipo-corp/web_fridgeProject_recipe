import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { AppLogo } from "../AppLogo";
import { company } from "../../lib/companyInfo";
import { initialLandingLanguage, landingLanguageFromQuery, searchWithLandingLanguage } from "../../lib/landingLanguage";
import {
  displayLanguageToUiLanguage,
  languageSourceStorageKey,
  readStoredDisplayLanguage,
  uiLanguageToDisplayLanguage,
  writeDisplayLanguage,
  type UiLanguage,
} from "../../lib/languageStorage";
import { websitePrivacy } from "../../lib/websitePrivacy";
import { publicAsset } from "../../lib/publicAsset";
import { siteUrl } from "../../lib/siteMeta";
import { useTheme } from "../../lib/theme";
import { landingCopy } from "../landing/landingCopy";

function readInitialLanguage(): UiLanguage {
  if (typeof window === "undefined") {
    return "en";
  }
  const fromLink = landingLanguageFromQuery(window.location.search);
  if (fromLink !== null) {
    // A shared ?lang= link is an explicit choice: remember it so plain internal links keep it.
    writeDisplayLanguage(uiLanguageToDisplayLanguage(fromLink), "manual");
  }
  // Only a language the visitor chose counts; an auto-detected value (older site versions
  // stored one from the browser) does not override English.
  const stored = readStoredDisplayLanguage();
  const chosen =
    stored !== null && window.localStorage.getItem(languageSourceStorageKey) === "manual"
      ? displayLanguageToUiLanguage(stored)
      : null;
  if (fromLink === null && window.location.pathname.endsWith("/index.ko.html")) {
    return "ko";
  }
  return initialLandingLanguage(window.location.search, chosen);
}

/** Canonical form of an internal link: English has no lang parameter, Korean has ?lang=ko. */
export function langHref(path: string, lang: UiLanguage, hash = ""): string {
  return `${path}${lang === "ko" ? "?lang=ko" : ""}${hash}`;
}

/** Base-aware internal link for preview subpath deployments; equals `langHref` at root `/`. */
export function siteHref(path: string, lang: UiLanguage, hash = ""): string {
  return `${publicAsset(path)}${lang === "ko" ? "?lang=ko" : ""}${hash}`;
}

/** Absolute canonical URL of `path` in `lang`. */
export function canonicalUrl(path: string, lang: UiLanguage): string {
  return `${siteUrl}${langHref(path, lang)}`;
}

type PageHead = {
  readonly title: string;
  readonly description: string;
  /** Path of this page, e.g. "/" or "/privacy". */
  readonly path: string;
};

function upsertLink(selector: string, create: () => HTMLLinkElement): HTMLLinkElement {
  const existing = document.head.querySelector<HTMLLinkElement>(selector);
  if (existing !== null) {
    return existing;
  }
  const link = create();
  document.head.appendChild(link);
  return link;
}

/** Points canonical and the en/ko/x-default alternates at this page's own URLs. */
export function applyPageLinks(path: string, lang: UiLanguage): void {
  upsertLink('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" })).href =
    canonicalUrl(path, lang);
  for (const [hreflang, target] of [
    ["en", canonicalUrl(path, "en")],
    ["ko", canonicalUrl(path, "ko")],
    ["x-default", canonicalUrl(path, "en")],
  ] as const) {
    upsertLink(`link[rel="alternate"][hreflang="${hreflang}"]`, () =>
      Object.assign(document.createElement("link"), { rel: "alternate", hreflang }),
    ).href = target;
  }
}

/**
 * Language state shared by the introduction and the legal pages: `?lang=` link → stored choice
 * → browser. Switching remembers the choice and keeps the URL shareable. Also keeps
 * `<html lang>`, the title, the description, canonical and hreflang in step with the page.
 */
export function useSitePage(head: (lang: UiLanguage) => PageHead, initialLanguage?: UiLanguage): {
  readonly lang: UiLanguage;
  readonly switchLanguage: () => void;
} {
  const [lang, setLang] = useState<UiLanguage>(() => initialLanguage ?? readInitialLanguage());
  const current = head(lang);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("lang", lang);
    root.setAttribute("data-page", "landing");
    document.title = current.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", current.description);
    applyPageLinks(current.path, lang);
  }, [lang, current.title, current.description, current.path]);

  useEffect(
    () => () => {
      document.documentElement.removeAttribute("data-page");
    },
    [],
  );

  const switchLanguage = (): void => {
    const next: UiLanguage = lang === "ko" ? "en" : "ko";
    setLang(next);
    writeDisplayLanguage(uiLanguageToDisplayLanguage(next), "manual");
    const params = new URLSearchParams(searchWithLandingLanguage(window.location.search, next));
    if (next === "en") {
      params.delete("lang");
    }
    const search = params.toString();
    const path = window.location.pathname.replace(/\/index\.ko\.html$/, "/");
    window.history.replaceState(null, "", `${path}${search ? `?${search}` : ""}${window.location.hash}`);
  };

  return { lang, switchLanguage };
}

export function SiteTopBar({
  lang,
  onSwitchLanguage,
  nav,
  pageDirectory = "",
}: {
  readonly lang: UiLanguage;
  readonly onSwitchLanguage: () => void;
  readonly pageDirectory?: string;
  readonly nav?: readonly { readonly href: string; readonly label: string }[];
}): JSX.Element {
  const header = landingCopy[lang].header;
  const { resolved, toggle } = useTheme();
  const dark = resolved === "dark";

  return (
    <>
      <a className="lp-skip" href="#lp-main">
        {lang === "ko" ? "본문으로 건너뛰기" : "Skip to content"}
      </a>
      <header className="lp-header">
        <div className="lp-header__inner lp-wrap">
          <a className="lp-brand" href={typeof window === "undefined" && lang === "ko" ? publicAsset("index.ko.html?lang=ko") : siteHref("/", lang)} aria-label={`KeepCook by ${company.nameEn}`}>
            <AppLogo className="lp-brand__logo" size={32} />
            <span className="lp-brand__text">
              <strong>KeepCook</strong>
              <small>{header.byline}</small>
            </span>
          </a>
          {nav ? (
            <nav className="lp-nav" aria-label={lang === "ko" ? "페이지 구역" : "Page sections"}>
              {nav.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
            </nav>
          ) : (
            <span className="lp-nav" aria-hidden="true" />
          )}
          <div className="lp-header__controls">
            {typeof window === "undefined" ? (
              <a
                className="lp-chip-button"
                href={publicAsset(pageDirectory + (lang === "en" ? "index.ko.html?lang=ko" : "index.html?lang=en"))}
                aria-label={header.langAria}
              >
                {header.langButton}
              </a>
            ) : (
              <>
                <button type="button" className="lp-chip-button" onClick={onSwitchLanguage} aria-label={header.langAria}>
                  {header.langButton}
                </button>
                <button
                  type="button"
                  className="lp-chip-button lp-chip-button--icon"
                  onClick={toggle}
                  aria-label={dark ? header.themeToLight : header.themeToDark}
                >
                  {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
                </button>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

type CompanyRow = { readonly label: string; readonly value: string; readonly email?: boolean };

/**
 * Company facts that have a value. A fact without one (business registration number, street
 * address, English spelling of the representative's name) is simply not shown; it appears by
 * itself once `src/lib/companyInfo.ts` gets the value.
 */
export function companyRows(lang: UiLanguage): readonly CompanyRow[] {
  const c = landingCopy[lang].company;
  const rows: CompanyRow[] = [{ label: c.nameLabel, value: c.name }];
  if (c.representative !== null) {
    rows.push({ label: c.representativeLabel, value: c.representative });
  }
  if (company.businessRegistrationNumber !== null) {
    rows.push({ label: c.businessNumberLabel, value: company.businessRegistrationNumber });
  }
  rows.push({ label: c.addressLabel, value: c.address });
  rows.push({ label: c.emailLabel, value: company.email, email: true });
  return rows;
}

/** Company details as a definition list (About section). */
export function CompanyDetails({ lang, className }: { readonly lang: UiLanguage; readonly className?: string }): JSX.Element {
  return (
    <dl className={className ?? "lp-company"}>
      {companyRows(lang).map((row) => (
        <div key={row.label}>
          <dt>{row.label}</dt>
          <dd>
            {row.email ? (
              <a className="lp-link" href={`mailto:${row.value}`}>
                {row.value}
              </a>
            ) : (
              row.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function SiteFooter({ lang }: { readonly lang: UiLanguage }): JSX.Element {
  const copy = landingCopy[lang];
  const c = copy.company;
  return (
    <footer className="lp-footer">
      <div className="lp-wrap lp-footer__inner">
        <div className="lp-footer__brand">
          <AppLogo className="lp-brand__logo" size={28} />
          <span>
            <strong>KeepCook</strong> · {c.name}
          </span>
        </div>
        <ul className="lp-footer__links" aria-label={lang === "ko" ? "약관과 정책" : "Policies"}>
          <li>
            <a href={lang === "ko" && import.meta.env.BASE_URL !== "/"
              ? publicAsset("privacy/index.ko.html?lang=ko") : siteHref("/privacy", lang)}>
              {websitePrivacy[lang].title}
            </a>
          </li>
          <li>
            {__KC_LEGAL_PAGES__ ? (
              <a href={siteHref("/terms", lang)}>{lang === "ko" ? "앱 이용약관" : "App terms of service"}</a>
            ) : (
              copy.footer.appTerms
            )}
          </li>
        </ul>
        <p className="lp-footer__company">
          {companyRows(lang).map((row) => (
            <span key={row.label}>
              {row.label}{" "}
              {row.email ? <a href={`mailto:${row.value}`}>{row.value}</a> : row.value}
            </span>
          ))}
        </p>
        <p className="lp-footer__note">
          {copy.footer.note} © 2026 {company.nameEn}
        </p>
      </div>
    </footer>
  );
}
