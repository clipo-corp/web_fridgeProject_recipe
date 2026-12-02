import { useRef, type CSSProperties } from "react";
import { Check, Github } from "lucide-react";
import { company } from "../../lib/companyInfo";
import { CompanyDetails, SiteFooter, SiteTopBar, useSitePage } from "../site/SiteChrome";
import { landingCopy, type LandingCopy } from "./landingCopy";
import { useLandingMotion } from "./useLandingMotion";
import { WaitlistForm } from "./WaitlistForm";

/**
 * Company and product introduction (the site's front door).
 * Visual language follows the app's PRO screen: black (or white) page, very dark grey
 * cards, thin hairlines, white pill primary action, green only for links and emphasis.
 * Scroll motion (`useLandingMotion`) only enhances: every `data-reveal` item, fact value and
 * timeline step renders complete without it, and reduced motion keeps the page that way.
 */
export function LandingPage(): JSX.Element {
  const { lang, switchLanguage } = useSitePage((language) => ({
    title: landingCopy[language].meta.title,
    description: landingCopy[language].meta.description,
    path: "/",
  }));
  const copy = landingCopy[lang];
  const rootRef = useRef<HTMLDivElement>(null);
  useLandingMotion(rootRef);

  return (
    <div className="lp" lang={lang} ref={rootRef}>
      {/* Page tint behind the sections; scroll motion cross-fades it between sections. */}
      <div className="lp-backdrop" aria-hidden="true">
        <span className="lp-backdrop__tone lp-backdrop__tone--soft" />
        <span className="lp-backdrop__tone lp-backdrop__tone--green" />
      </div>
      <SiteTopBar lang={lang} onSwitchLanguage={switchLanguage} nav={copy.header.nav} progress />
      <main id="lp-main">
        <Hero copy={copy} />
        <Facts copy={copy} />
        <ProblemSolution copy={copy} />
        <Features copy={copy} />
        <Screens copy={copy} />
        <Languages copy={copy} />
        <Safety copy={copy} />
        <LaunchStatus copy={copy} lang={lang} />
        <About copy={copy} lang={lang} />
      </main>
      <SiteFooter lang={lang} />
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
      <p className="lp-eyebrow" data-reveal="">
        {eyebrow}
      </p>
      <h2 id={id} className="lp-h2" data-reveal="">
        {title}
      </h2>
      {body ? (
        <p className="lp-lead" data-reveal="">
          {body}
        </p>
      ) : null}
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
          <h1 id="lp-hero-title" className="lp-h1">
            {hero.titleLines.map((line, index) => (
              <span key={line} className={`lp-h1__line lp-enter lp-enter--${index + 2}`}>
                {line}
                {index < hero.titleLines.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <p className="lp-hero__body lp-enter lp-enter--4">{hero.body}</p>
          <div className="lp-hero__actions lp-enter lp-enter--5">
            <a className="lp-button" href="#features">
              {hero.primary}
            </a>
            <a className="lp-link" href="#screens">
              {hero.secondary} <span aria-hidden="true">→</span>
            </a>
          </div>
          <ul className="lp-stores lp-enter lp-enter--6">
            {hero.storeBadges.map((badge) => (
              <li key={badge} className="lp-store">
                {badge}
              </li>
            ))}
          </ul>
        </div>
        <div className="lp-hero__visual lp-enter lp-enter--visual">
          <div className="lp-hero__device" data-depth="device">
            <span className="lp-hero__shadow" aria-hidden="true" />
            <figure className="lp-phone lp-phone--hero">
              <img
                src={copy.screens.items.find((item) => item.src?.includes("/recipe-"))?.src ?? undefined}
                alt={hero.phoneAlt}
                width={540}
                height={1174}
                fetchPriority="high"
              />
            </figure>
          </div>
          <div className="lp-fridge lp-enter lp-enter--card" data-depth="card" aria-label={hero.fridgeTitle}>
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
      <dl className="lp-wrap lp-facts__grid" data-reveal-group="">
        {copy.facts.map((fact) => (
          <div key={fact.label} className="lp-fact" data-reveal="">
            <dt className="lp-fact__value">
              {/* The real value stays in the text; the count-up is a visual layer on top. */}
              <span className="lp-count" data-value={fact.value}>
                <span className="lp-count__final">{fact.value}</span>
                <span className="lp-count__live" aria-hidden="true" />
              </span>
            </dt>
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
            <li key={row.emoji} className="lp-ps__row" data-reveal="">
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
            <li key={item.title} className="lp-card lp-feature" data-reveal="">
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
  // Only real captures; a slot without one (src: null) stays hidden until it arrives.
  const shown = screens.items.filter((item) => item.src !== null);
  return (
    <section id="screens" className="lp-section" data-tone="soft" aria-labelledby="lp-screens-title">
      <div className="lp-wrap">
        <SectionHead
          id="lp-screens-title"
          eyebrow={screens.eyebrow}
          title={screens.title}
          body={screens.body}
        />
      </div>
      <ul
        className="lp-screens"
        data-reveal-group=""
        tabIndex={0}
        aria-label={screens.title}
        style={{ "--lp-screen-count": shown.length } as CSSProperties}
      >
        {shown.map((item) => (
          <li key={item.title} className="lp-screen" data-reveal="">
            {item.src ? (
              <figure className="lp-phone">
                <img src={item.src} alt={item.alt} width={540} height={1174} decoding="async" />
              </figure>
            ) : (
              <figure className="lp-phone lp-phone--placeholder" role="img" aria-label={item.alt}>
                <span className="lp-phone__placeholder" aria-hidden="true">
                  <span className="lp-phone__placeholder-emoji">{item.placeholderEmoji ?? "📱"}</span>
                  {screens.placeholderText}
                </span>
              </figure>
            )}
            <p className="lp-screen__title">{item.title}</p>
            <p className="lp-screen__caption">{item.caption}</p>
          </li>
        ))}
      </ul>
      {/* Where the carousel is (phones and tablets); decorative, the list itself scrolls. */}
      <div
        className="lp-screens__track"
        aria-hidden="true"
        style={{ "--lp-screen-count": shown.length } as CSSProperties}
      >
        <span className="lp-screens__thumb" />
      </div>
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
            <li key={item.lang} className="lp-lang" data-reveal="">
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
            <article key={card.title} className="lp-card lp-safety__card" data-reveal="">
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

function LaunchStatus({ copy, lang }: { readonly copy: LandingCopy; readonly lang: LandingLang }): JSX.Element {
  const status = copy.status;
  return (
    <section id="status" className="lp-section" data-tone="green" aria-labelledby="lp-status-title">
      <div className="lp-wrap lp-status">
        <div>
          <SectionHead
            id="lp-status-title"
            eyebrow={status.eyebrow}
            title={status.title}
            body={status.body}
          />
          <p className="lp-status-pill" data-reveal="">
            <span className="lp-status-dot" aria-hidden="true" />
            {status.badge}
          </p>
        </div>
        <ol className="lp-steps">
          {status.steps.map((step, index) => (
            <li key={step.title} className={`lp-step lp-step--${step.state}`} data-reveal="">
              <span className="lp-step__rail" aria-hidden="true">
                {/* Two faces: grey number, then the filled one once the timeline reaches it. */}
                <span className="lp-step__circle">
                  <span className="lp-step__face lp-step__face--off">{index + 1}</span>
                  {step.state === "todo" ? null : (
                    <span className="lp-step__face lp-step__face--on">
                      {step.state === "done" ? <Check size={16} strokeWidth={3} /> : index + 1}
                    </span>
                  )}
                </span>
                {index < status.steps.length - 1 ? (
                  <span className="lp-step__line">
                    {status.steps[index + 1]?.state === "todo" ? null : <span className="lp-step__fill" />}
                  </span>
                ) : null}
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
                {step.detail ? <p className="lp-step__detail">{step.detail}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="lp-wrap lp-status__waitlist">
        {__KC_LAUNCH_WAITLIST__ ? (
          <WaitlistForm lang={lang} />
        ) : (
          <p className="lp-status__contact" data-reveal="">
            {status.waitlist.fallbackBefore}
            <a className="lp-link" href={`mailto:${company.email}`}>
              {company.email}
            </a>
            {status.waitlist.fallbackAfter}
          </p>
        )}
      </div>
    </section>
  );
}

type LandingLang = "ko" | "en";

function About({ copy, lang }: { readonly copy: LandingCopy; readonly lang: LandingLang }): JSX.Element {
  const about = copy.about;
  return (
    <section id="about" className="lp-section lp-section--last" aria-labelledby="lp-about-title">
      <div className="lp-wrap">
        <div className="lp-card lp-contact" data-reveal="">
          <div>
            <p className="lp-eyebrow">{about.eyebrow}</p>
            <h2 id="lp-about-title" className="lp-h2">
              {about.title}
            </h2>
            {about.body.map((line) => (
              <p key={line} className="lp-lead">
                {line}
              </p>
            ))}
            <a className="lp-button lp-button--secondary lp-about__github" href={company.github} rel="noreferrer">
              <Github size={18} aria-hidden="true" />
              {about.githubLabel} · {company.github.replace("https://github.com/", "")}
            </a>
          </div>
          <CompanyDetails lang={lang} className="lp-contact__list" />
        </div>
      </div>
    </section>
  );
}
