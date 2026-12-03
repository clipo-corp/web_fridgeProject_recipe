/**
 * What this build shows. Public release is split in two (coordinator, 2026-12-03):
 * - Release A (now): only confirmed facts. App legal pages stay behind the pre-launch card and
 *   the launch-news sign-up is off.
 * - Release B (after the owner's company details and legal review): turn these on.
 *
 * Vite injects them as compile-time constants (`__KC_LEGAL_PAGES__`,
 * `__KC_LAUNCH_WAITLIST__`, see vite.config.ts), so code behind an "off" flag is removed from
 * the bundle, and the build also derives the hidden Netlify form, `_headers` (noindex) and
 * `sitemap.xml` from the same values (src/lib/sitePublishing.ts).
 */
export type ReleaseFlags = {
  /** App terms and their footer link. The website privacy notice is always public. */
  readonly legalPages: boolean;
  /** Launch-news sign-up (Netlify Forms) and its hidden static form in index.html. */
  readonly launchWaitlist: boolean;
};

export const releaseFlags: ReleaseFlags = {
  legalPages: false,
  launchWaitlist: false,
};
