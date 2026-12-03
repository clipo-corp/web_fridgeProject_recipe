import type { UiLanguage } from "../../lib/languageStorage";
import { websitePrivacy } from "../../lib/websitePrivacy";
import { CompanyDetails, SiteFooter, SiteTopBar, useSitePage } from "./SiteChrome";

export function WebsitePrivacyPage({ initialLanguage }: { readonly initialLanguage?: UiLanguage } = {}): JSX.Element {
  const { lang, switchLanguage } = useSitePage((language) => ({
    title: `${websitePrivacy[language].title} · KeepCook`,
    description: websitePrivacy[language].description,
    path: "/privacy",
  }), initialLanguage);
  const notice = websitePrivacy[lang];
  return (
    <div className="lp" lang={lang}>
      <SiteTopBar lang={lang} onSwitchLanguage={switchLanguage} pageDirectory="privacy/" />
      <main className="lp-legal lp-wrap" id="lp-main">
        <h1 className="lp-h2 lp-legal__title">{notice.title}</h1>
        <div className="lp-legal__body">
          <p><time dateTime="2026-12-03">{notice.effective}</time></p>
          <p>{notice.scope}</p>
          {notice.sections.map((section) => (
            <section key={section.title}>
              <h2 className="lp-legal__h2">{section.title}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </section>
          ))}
          <section>
            <h2 className="lp-legal__h2">{notice.operator}</h2>
            <p>{notice.rights}</p>
            <CompanyDetails lang={lang} className="lp-contact__list" />
          </section>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
