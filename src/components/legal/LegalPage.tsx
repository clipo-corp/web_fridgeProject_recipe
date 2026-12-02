import { useMemo } from "react";
import { siteUrl } from "../../lib/siteMeta";
import { SiteFooter, SiteTopBar, useSitePage } from "../site/SiteChrome";
import { legalChrome, legalSource, type LegalDocument } from "./legalContent";
import { LegalBlocks, parseLegalMarkdown, renderInline } from "./legalMarkdown";

/** /privacy and /terms: pre-effective drafts in Korean and English. */
export function LegalPage({ document: doc }: { readonly document: LegalDocument }): JSX.Element {
  const { lang, switchLanguage } = useSitePage((language) => {
    const firstLine = legalSource[doc][language].split("\n")[0] ?? "";
    const title = firstLine.replace(/^#\s*/, "");
    return {
      title: `${title} · Keep Cook`,
      description: `${title} — Keep Cook (${legalChrome[language].draftTitle})`,
      canonical: `${siteUrl}/${doc}${language === "ko" ? "?lang=ko" : ""}`,
    };
  });
  const blocks = useMemo(() => parseLegalMarkdown(legalSource[doc][lang]), [doc, lang]);
  const chrome = legalChrome[lang];
  const title = blocks.find((block) => block.type === "heading" && block.level === 1);
  const sections = blocks.filter((block) => block.type === "heading" && block.level === 2);
  const other: LegalDocument = doc === "privacy" ? "terms" : "privacy";

  return (
    <div className="lp" lang={lang}>
      <SiteTopBar lang={lang} onSwitchLanguage={switchLanguage} />
      <main id="lp-main" className="lp-legal lp-wrap">
        <p className="lp-legal__nav">
          <a className="lp-link" href={`/?lang=${lang}`}>
            ← {chrome.back}
          </a>
          <a className="lp-link" href={`/${other}?lang=${lang}`}>
            {chrome.other[other]} →
          </a>
        </p>
        <div className="lp-legal__draft" role="note">
          <strong>{chrome.draftTitle}</strong>
          <span>{renderInline(chrome.draftBody)}</span>
        </div>
        <h1 className="lp-h2 lp-legal__title">{title && title.type === "heading" ? title.text : chrome.other[doc]}</h1>
        <nav className="lp-legal__toc" aria-label={chrome.toc}>
          <p className="lp-eyebrow">{chrome.toc}</p>
          <ol>
            {sections.map((section) =>
              section.type === "heading" ? (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.text}</a>
                </li>
              ) : null,
            )}
          </ol>
        </nav>
        <article className="lp-legal__body">
          <LegalBlocks blocks={blocks} />
        </article>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
