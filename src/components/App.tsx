import { appRouteForPath } from "../lib/routes";
import { ThemeProvider } from "../lib/theme";
import { LandingPage } from "./landing/LandingPage";
import { LegalPage } from "./legal/LegalPage";
import { PrelaunchPage } from "./PrelaunchPage";

/**
 * Public site: the company and product introduction, and the privacy policy and terms
 * (pre-effective drafts, Korean and English).
 *
 * Catalog, recipe detail, install and support stay behind the pre-launch card (served with
 * noindex) and are deliberately not imported, so none of their code ships:
 * - catalog/detail/install call the Render API from the visitor's browser;
 * - install links to an unconfirmed store address;
 * - the legacy privacy/support pages carry old company and personal contact details.
 * `scripts/check-public-bundle.mjs` fails the build if any of that comes back.
 */
export function App(): JSX.Element {
  const route = appRouteForPath(window.location.pathname);

  return (
    <ThemeProvider>
      {route.kind === "home" ? (
        <LandingPage />
      ) : route.kind === "privacy" ? (
        <LegalPage document="privacy" />
      ) : route.kind === "terms" ? (
        <LegalPage document="terms" />
      ) : (
        <PrelaunchPage />
      )}
    </ThemeProvider>
  );
}
