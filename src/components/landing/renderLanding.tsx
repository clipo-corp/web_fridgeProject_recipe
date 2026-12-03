import { renderToStaticMarkup } from "react-dom/server";
import type { UiLanguage } from "../../lib/languageStorage";
import { ThemeProvider } from "../../lib/theme";
import { WebsitePrivacyPage } from "../site/WebsitePrivacyPage";
import { LandingPage } from "./LandingPage";

export function renderPublicPage(language: UiLanguage, page: "home" | "privacy"): string {
  return renderToStaticMarkup(
    <ThemeProvider>
      {page === "privacy" ? <WebsitePrivacyPage initialLanguage={language} /> : <LandingPage initialLanguage={language} />}
    </ThemeProvider>,
  );
}
