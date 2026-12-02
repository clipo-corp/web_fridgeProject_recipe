import { useEffect, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { AppLogo } from "../AppLogo";
import { company, toConfirmMark } from "../../lib/companyInfo";
import { initialLandingLanguage, searchWithLandingLanguage } from "../../lib/landingLanguage";
import {
  displayLanguageToUiLanguage,
  readStoredDisplayLanguage,
  uiLanguageToDisplayLanguage,
  writeDisplayLanguage,
  type UiLanguage,
} from "../../lib/languageStorage";
import { useTheme } from "../../lib/theme";
import { landingCopy } from "../landing/landingCopy";

function readInitialLanguage(): UiLanguage {
  if (typeof window === "undefined") {
    return "en";
  }
  const stored = readStoredDisplayLanguage();
  return initialLandingLanguage(
    window.location.search,
    stored === null ? null : displayLanguageToUiLanguage(stored),
    typeof navigator === "undefined" ? null : navigator.language,
  );
}

type PageHead = {
  readonly title: string;
  readonly description: string;
  /** Absolute canonical URL for this page and language. */
  readonly canonical: string;
};

/**
 * Language state shared by the introduction and the legal pages: `?lang=` link → stored choice
 * → browser. Switching remembers the choice and keeps the URL shareable. Also keeps
 * `<html lang>`, the title, the description and the canonical link in step with the page.
 */
export function useSitePage(head: (lang: UiLanguage) => PageHead): {
  readonly lang: UiLanguage;
  readonly switchLanguage: () => void;
} {
  const [lang, setLang] = useState<UiLanguage>(readInitialLanguage);
  const current = head(lang);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("lang", lang);
    root.setAttribute("data-page", "landing");
    document.title = current.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", current.description);
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical === null) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = current.canonical;
  }, [lang, current.title, current.description, current.canonical]);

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
    const search = searchWithLandingLanguage(window.location.search, next);
    window.history.replaceState(null, "", `${window.location.pathname}${search}${window.location.hash}`);
  };

  return { lang, switchLanguage };
}

/** A visible "to be confirmed" blank. Never replaced by a guess. */
export function Tbc({ lang, children }: { readonly lang: UiLanguage; readonly children?: ReactNode }): JSX.Element {
  return <span className="lp-tbc">{children ?? toConfirmMark[lang]}</span>;
}

export function SiteTopBar({
  lang,
  onSwitchLanguage,
  nav,
}: {
  readonly lang: UiLanguage;
  readonly onSwitchLanguage: () => void;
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
          <a className="lp-brand" href={`/?lang=${lang}`} aria-label={`Keep Cook by ${company.nameEn}`}>
            <AppLogo className="lp-brand__logo" size={32} />
            <span className="lp-brand__text">
              <strong>Keep Cook</strong>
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
          </div>
        </div>
      </header>
    </>
  );
}

/** Company details as a definition list (About section and legal pages). */
export function CompanyDetails({ lang, className }: { readonly lang: UiLanguage; readonly className?: string }): JSX.Element {
  const c = landingCopy[lang].company;
  return (
    <dl className={className ?? "lp-company"}>
      <div>
        <dt>{c.nameLabel}</dt>
        <dd>{c.name}</dd>
      </div>
      <div>
        <dt>{c.representativeLabel}</dt>
        <dd>
          <TbcText lang={lang} text={c.representative} />
        </dd>
      </div>
      <div>
        <dt>{c.businessNumberLabel}</dt>
        <dd>{company.businessRegistrationNumber ?? <Tbc lang={lang} />}</dd>
      </div>
      <div>
        <dt>{c.addressLabel}</dt>
        <dd>
          <TbcText lang={lang} text={c.address} />
        </dd>
      </div>
      <div>
        <dt>{c.emailLabel}</dt>
        <dd>
          <a className="lp-link" href={`mailto:${company.email}`}>
            {company.email}
          </a>
        </dd>
      </div>
    </dl>
  );
}

/** Renders text, turning any ［…］ blank inside it into a visible Tbc mark. */
export function TbcText({ lang, text }: { readonly lang: UiLanguage; readonly text: string }): JSX.Element {
  const parts = text.split(/(［[^］]*］)/);
  return (
    <>
      {parts.map((part, index) =>
        /^［[^］]*］$/.test(part) ? (
          <Tbc key={index} lang={lang}>
            {part}
          </Tbc>
        ) : (
          part
        ),
      )}
    </>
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
            <strong>Keep Cook</strong> · {c.name}
          </span>
        </div>
        <ul className="lp-footer__links" aria-label={lang === "ko" ? "약관과 정책" : "Policies"}>
          {copy.footer.legalLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a> <span className="lp-footer__tag">{copy.footer.draftTag}</span>
            </li>
          ))}
        </ul>
        <p className="lp-footer__company">
          <span>
            {c.nameLabel} {c.name}
          </span>
          <span>
            {c.representativeLabel} <TbcText lang={lang} text={c.representative} />
          </span>
          <span>
            {c.businessNumberLabel} {company.businessRegistrationNumber ?? <Tbc lang={lang} />}
          </span>
          <span>
            {c.addressLabel} <TbcText lang={lang} text={c.address} />
          </span>
          <span>
            {c.emailLabel}{" "}
            <a href={`mailto:${company.email}`}>{company.email}</a>
          </span>
        </p>
        <p className="lp-footer__note">
          {copy.footer.note} © 2026 {company.nameEn}
        </p>
      </div>
    </footer>
  );
}
