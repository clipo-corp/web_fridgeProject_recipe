import { renderToStaticMarkup } from "react-dom/server";
import type { UiLanguage } from "../../lib/languageStorage";
import { ThemeProvider } from "../../lib/theme";
import { LandingPage } from "./LandingPage";

export function renderLanding(language: UiLanguage): string {
  return renderToStaticMarkup(
    <ThemeProvider>
      <LandingPage initialLanguage={language} />
    </ThemeProvider>,
  );
}
