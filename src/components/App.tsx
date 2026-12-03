import { appRouteForPath } from "../lib/routes";
import { ThemeProvider } from "../lib/theme";
import { LandingPage } from "./landing/LandingPage";
import { WebsitePrivacyPage } from "./site/WebsitePrivacyPage";
import { LegalPage } from "./legal/LegalPage";
import { PrelaunchPage } from "./PrelaunchPage";

/**
 * The public site contains the product introduction and website privacy notice.
 * App terms stay behind their release flag.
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
      ) : route.kind === "privacy" ? (
        <WebsitePrivacyPage />
      ) : __KC_LEGAL_PAGES__ && route.kind === "terms" ? (
        <LegalPage document="terms" />
      ) : (
        <PrelaunchPage />
      )}
    </ThemeProvider>
  );
}
