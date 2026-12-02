import { appRouteForPath } from "../lib/routes";
import { ThemeProvider } from "../lib/theme";
import { LandingPage } from "./landing/LandingPage";
import { PrelaunchPage } from "./PrelaunchPage";

/**
 * Public site: only the company and product introduction is open.
 *
 * The recipe catalog, recipe detail, install, privacy and support pages stay behind the
 * pre-launch card and are deliberately not imported here, so none of their code ships in the
 * public bundle:
 * - privacy/support still carry legacy company and personal contact details that the owner
 *   has to confirm first;
 * - catalog/detail/install call the Render API from the visitor's browser;
 * - install links to an unconfirmed store address.
 * `scripts/check-public-bundle.mjs` fails the build if any of that comes back.
 * The routes stay recognised in `routes.ts` so reopening a page is a one-line change here.
 */
export function App(): JSX.Element {
  const route = appRouteForPath(window.location.pathname);

  return <ThemeProvider>{route.kind === "home" ? <LandingPage /> : <PrelaunchPage />}</ThemeProvider>;
}
