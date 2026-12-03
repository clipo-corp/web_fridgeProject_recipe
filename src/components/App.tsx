import { appRouteForPath } from "../lib/routes";
import { ThemeProvider } from "../lib/theme";
import { LandingPage } from "./landing/LandingPage";
import { LegalPage } from "./legal/LegalPage";
import { PrelaunchPage } from "./PrelaunchPage";

/**
 * Public site: the company and product introduction. The privacy policy and terms pages
 * (Korean and English drafts) open only in release B (`releaseFlags.legalPages`); until then
 * /privacy and /terms show the pre-launch card, and the compile-time flag keeps the draft text
 * out of the bundle.
 *
 * Catalog, recipe detail, install and support stay behind the pre-launch card (served with
 * noindex) and are deliberately not imported, so none of their code ships:
 * - catalog/detail/install call the Render API from the visitor's browser;
 * - install links to an unconfirmed store address;
 * - the legacy privacy/support pages carry old company and personal contact details.
 * `scripts/check-public-bundle.mjs` fails the build if any of that comes back.
 */
export function App(): JSX.Element {
  const path = window.location.pathname;
  const base = import.meta.env.BASE_URL;
  const route = appRouteForPath(path.startsWith(base) ? `/${path.slice(base.length)}` : path);

  return (
    <ThemeProvider>
      {route.kind === "home" ? (
        <LandingPage />
      ) : __KC_LEGAL_PAGES__ && route.kind === "privacy" ? (
        <LegalPage document="privacy" />
      ) : __KC_LEGAL_PAGES__ && route.kind === "terms" ? (
        <LegalPage document="terms" />
      ) : (
        <PrelaunchPage />
      )}
    </ThemeProvider>
  );
}
