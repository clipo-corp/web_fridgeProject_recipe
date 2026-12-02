import { useEffect, useState } from "react";
import { Check, Moon, Sun } from "lucide-react";
import { AppLogo } from "../AppLogo";
import {
  initialLandingLanguage,
  searchWithLandingLanguage,
} from "../../lib/landingLanguage";
import {
  displayLanguageToUiLanguage,
  readStoredDisplayLanguage,
  uiLanguageToDisplayLanguage,
  writeDisplayLanguage,
  type UiLanguage,
} from "../../lib/languagePreference";
import { useTheme } from "../../lib/theme";
import { LANDING_CONTACT_EMAIL, landingCopy, type LandingCopy } from "./landingCopy";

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

/**
 * Company and product introduction (the site's front door).
 * Visual language follows the app's PRO screen: black (or white) page, very dark grey
 * cards, thin hairlines, white pill primary action, green only for links and emphasis.
 */
export function LandingPage(): JSX.Element {
  const [lang, setLang] = useState<UiLanguage>(readInitialLanguage);
  const { resolved, toggle } = useTheme();
  const copy = landingCopy[lang];
  const dark = resolved === "dark";

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("data-page", "landing");
    document.title = copy.meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", copy.meta.description);
  }, [lang, copy]);

  useEffect(
    () => () => {
      document.documentElement.removeAttribute("data-page");
    },
    [],
  );

  const switchLanguage = (): void => {
    const next: UiLanguage = lang === "ko" ? "en" : "ko";
    setLang(next);
    // Remember the choice for the recipe pages too, and keep the URL shareable.
    writeDisplayLanguage(uiLanguageToDisplayLanguage(next), "manual");
    const search = searchWithLandingLanguage(window.location.search, next);
    window.history.replaceState(null, "", `${window.location.pathname}${search}${window.location.hash}`);
  };

  return (
    <div className="lp" lang={lang}>
      <a className="lp-skip" href="#lp-main">
        {lang === "ko" ? "본문으로 건너뛰기" : "Skip to content"}
      </a>
      <header className="lp-header">
        <div className="lp-header__inner lp-wrap">
          <a className="lp-brand" href="/" aria-label="Keep Cook by Palmeir Lab">
            <AppLogo className="lp-brand__logo" size={32} />
            <span className="lp-brand__text">
              <strong>Keep Cook</strong>
              <small>{copy.header.byline}</small>
            </span>
          </a>
          <nav className="lp-nav" aria-label={lang === "ko" ? "페이지 구역" : "Page sections"}>
            {copy.header.nav.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="lp-header__controls">
            <button
              type="button"
              className="lp-chip-button"
              onClick={switchLanguage}
              aria-label={copy.header.langAria}
            >
              {copy.header.langButton}
            </button>
            <button
              type="button"
              className="lp-chip-button lp-chip-button--icon"
              onClick={toggle}
              aria-label={dark ? copy.header.themeToLight : copy.header.themeToDark}
            >
              {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main id="lp-main">
        <Hero copy={copy} />
        <Facts copy={copy} />
        <ProblemSolution copy={copy} />
        <Features copy={copy} />
        <Screens copy={copy} />
        <Languages copy={copy} />
        <Safety copy={copy} />
        <LaunchStatus copy={copy} />
        <Contact copy={copy} />
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer__inner">
          <div className="lp-footer__brand">
            <AppLogo className="lp-brand__logo" size={28} />
            <span>
              <strong>Keep Cook</strong> · Palmeir Lab
            </span>
          </div>
          <nav className="lp-footer__links" aria-label={lang === "ko" ? "다른 페이지" : "More pages"}>
            {copy.footer.links.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <p className="lp-footer__note">
            {copy.footer.note} © 2026 Palmeir Lab
          </p>
        </div>
      </footer>
    </div>
  );
}

function SectionHead({
  id,
  eyebrow,
  title,
  body,
}: {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly body?: string;
}): JSX.Element {
  return (
    <div className="lp-head">
      <p className="lp-eyebrow">{eyebrow}</p>
      <h2 id={id} className="lp-h2">
        {title}
      </h2>
      {body ? <p className="lp-lead">{body}</p> : null}
    </div>
  );
}

function Hero({ copy }: { readonly copy: LandingCopy }): JSX.Element {
  const hero = copy.hero;
  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title">
      <div className="lp-wrap lp-hero__grid">
        <div className="lp-hero__copy">
          <p className="lp-status-pill lp-enter">
            <span className="lp-status-dot" aria-hidden="true" />
            {hero.status}
          </p>
          <h1 id="lp-hero-title" className="lp-h1 lp-enter lp-enter--2">
            {hero.titleLines.map((line, index) => (
              <span key={line} className="lp-h1__line">
                {line}
                {index < hero.titleLines.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <p className="lp-hero__body lp-enter lp-enter--3">{hero.body}</p>
          <div className="lp-hero__actions lp-enter lp-enter--3">
            <a className="lp-button" href="#features">
              {hero.primary}
            </a>
            <a className="lp-link" href="/recipe-catalog">
              {hero.secondary} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
        <div className="lp-hero__visual lp-enter lp-enter--2">
          <figure className="lp-phone lp-phone--hero">
            <img
              src={copy.screens.items[0]?.src}
              alt={hero.phoneAlt}
              width={540}
              height={1174}
              fetchPriority="high"
            />
          </figure>
          <div className="lp-fridge" aria-label={hero.fridgeTitle}>
            <p className="lp-fridge__title">{hero.fridgeTitle}</p>
            <ul className="lp-fridge__items">
              {hero.fridgeItems.map((item) => (
                <li key={item.name}>
                  <span aria-hidden="true">{item.emoji}</span>
                  {item.name}
                </li>
              ))}
            </ul>
            <div className="lp-fridge__result">
              <span className="lp-fridge__check" aria-hidden="true">
                <Check size={14} strokeWidth={3} />
              </span>
              <span>
                <small>{hero.fridgeResult}</small>
                <strong>{hero.fridgeResultTitle}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Facts({ copy }: { readonly copy: LandingCopy }): JSX.Element {
  return (
    <section className="lp-facts" aria-label={copy.factsLabel}>
      <dl className="lp-wrap lp-facts__grid">
        {copy.facts.map((fact) => (
          <div key={fact.label} className="lp-fact">
            <dt className="lp-fact__value">{fact.value}</dt>
            <dd className="lp-fact__label">{fact.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ProblemSolution({ copy }: { readonly copy: LandingCopy }): JSX.Element {
  const problem = copy.problem;
  return (
    <section className="lp-section" aria-labelledby="lp-problem-title">
      <div className="lp-wrap">
        <SectionHead id="lp-problem-title" eyebrow={problem.eyebrow} title={problem.title} />
        <ol className="lp-ps">
          {problem.rows.map((row) => (
            <li key={row.emoji} className="lp-ps__row">
              <span className="lp-tile" aria-hidden="true">
                {row.emoji}
              </span>
              <div className="lp-ps__problem">
                <p className="lp-label">{problem.problemLabel}</p>
                <p>{row.problem}</p>
              </div>
              <span className="lp-ps__arrow" aria-hidden="true">
                →
              </span>
              <div className="lp-ps__solution">
                <p className="lp-label lp-label--accent">{problem.solutionLabel}</p>
                <p>{row.solution}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Features({ copy }: { readonly copy: LandingCopy }): JSX.Element {
  const features = copy.features;
  return (
    <section id="features" className="lp-section" aria-labelledby="lp-features-title">
      <div className="lp-wrap">
        <SectionHead id="lp-features-title" eyebrow={features.eyebrow} title={features.title} />
        <ul className="lp-features">
          {features.items.map((item, index) => (
            <li key={item.title} className="lp-card lp-feature">
              <div className="lp-feature__top">
                <span className="lp-tile" aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="lp-feature__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="lp-h3">{item.title}</h3>
              <p className="lp-body">{item.body}</p>
              {item.note ? <p className="lp-feature__note">{item.note}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Screens({ copy }: { readonly copy: LandingCopy }): JSX.Element {
  const screens = copy.screens;
  return (
    <section id="screens" className="lp-section" aria-labelledby="lp-screens-title">
      <div className="lp-wrap">
        <SectionHead
          id="lp-screens-title"
          eyebrow={screens.eyebrow}
          title={screens.title}
          body={screens.body}
        />
      </div>
      <ul className="lp-screens" tabIndex={0} aria-label={screens.title}>
        {screens.items.map((item) => (
          <li key={item.src + item.title} className="lp-screen">
            <figure className="lp-phone">
              <img src={item.src} alt={item.alt} width={540} height={1174} decoding="async" />
            </figure>
            <p className="lp-screen__title">{item.title}</p>
            <p className="lp-screen__caption">{item.caption}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Languages({ copy }: { readonly copy: LandingCopy }): JSX.Element {
  const languages = copy.languages;
  return (
    <section className="lp-section" aria-labelledby="lp-languages-title">
      <div className="lp-wrap">
        <SectionHead
          id="lp-languages-title"
          eyebrow={languages.eyebrow}
          title={languages.title}
          body={languages.body}
        />
        <ul className="lp-langs">
          {languages.items.map((item) => (
            <li key={item.lang} className="lp-lang">
              <span className="lp-lang__native" lang={item.lang}>
                {item.native}
              </span>
              <span className="lp-lang__label">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Safety({ copy }: { readonly copy: LandingCopy }): JSX.Element {
  const safety = copy.safety;
  return (
    <section id="safety" className="lp-section" aria-labelledby="lp-safety-title">
      <div className="lp-wrap">
        <SectionHead id="lp-safety-title" eyebrow={safety.eyebrow} title={safety.title} />
        <div className="lp-safety">
          {safety.cards.map((card) => (
            <article key={card.title} className="lp-card lp-safety__card">
              <span className="lp-tile" aria-hidden="true">
                {card.emoji}
              </span>
              <h3 className="lp-h3">{card.title}</h3>
              <ul className="lp-checks">
                {card.points.map((point) => (
                  <li key={point}>
                    <Check className="lp-checks__icon" size={16} strokeWidth={2.5} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function LaunchStatus({ copy }: { readonly copy: LandingCopy }): JSX.Element {
  const status = copy.status;
  return (
    <section id="status" className="lp-section" aria-labelledby="lp-status-title">
      <div className="lp-wrap lp-status">
        <div>
          <SectionHead
            id="lp-status-title"
            eyebrow={status.eyebrow}
            title={status.title}
            body={status.body}
          />
          <p className="lp-status-pill">
            <span className="lp-status-dot" aria-hidden="true" />
            {status.badge}
          </p>
        </div>
        <ol className="lp-steps">
          {status.steps.map((step, index) => (
            <li key={step.title} className={`lp-step lp-step--${step.state}`}>
              <span className="lp-step__rail" aria-hidden="true">
                <span className="lp-step__circle">
                  {step.state === "done" ? <Check size={16} strokeWidth={3} /> : index + 1}
                </span>
                {index < status.steps.length - 1 ? <span className="lp-step__line" /> : null}
              </span>
              <div className="lp-step__copy">
                <p className="lp-step__title">
                  {step.title}
                  <span className="lp-visually-hidden">, {status.stateLabels[step.state]}</span>
                  {step.state === "now" ? (
                    <span className="lp-step__now" aria-hidden="true">
                      {status.stateLabels.now}
                    </span>
                  ) : null}
                </p>
                <p className="lp-step__detail">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Contact({ copy }: { readonly copy: LandingCopy }): JSX.Element {
  const contact = copy.contact;
  return (
    <section id="contact" className="lp-section lp-section--last" aria-labelledby="lp-contact-title">
      <div className="lp-wrap">
        <div className="lp-card lp-contact">
          <div>
            <p className="lp-eyebrow">{contact.eyebrow}</p>
            <h2 id="lp-contact-title" className="lp-h2">
              {contact.title}
            </h2>
            <p className="lp-lead">{contact.body}</p>
          </div>
          <dl className="lp-contact__list">
            <div>
              <dt>{contact.companyLabel}</dt>
              <dd>{contact.company}</dd>
            </div>
            <div>
              <dt>{contact.emailLabel}</dt>
              <dd>
                {LANDING_CONTACT_EMAIL ? (
                  <a className="lp-link" href={`mailto:${LANDING_CONTACT_EMAIL}`}>
                    {LANDING_CONTACT_EMAIL}
                  </a>
                ) : (
                  <span className="lp-placeholder" data-placeholder="contact-email">
                    {contact.emailPending}
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt>{contact.websiteLabel}</dt>
              <dd>keep-cook.com</dd>
            </div>
          </dl>
          <a className="lp-button lp-button--secondary" href="/support">
            {contact.support}
          </a>
        </div>
      </div>
    </section>
  );
}
