# Keep Cook Web Design System

## 1. Atmosphere & Identity

Keep Cook is a calm, practical kitchen companion: clear enough for a quick recipe decision and warm enough to feel at home in a daily routine. Its signature is fresh green used sparingly against soft neutral surfaces, with rounded, tactile controls and compact information hierarchy.

## 2. Color

### Palette

| Role | Token | Light | Dark | Usage |
|---|---|---|---|---|
| App surface | `--bg-app` | `#f8f9fa` | `#1a1b21` | Page background |
| Card surface | `--bg-card` | `#ffffff` | `#2a2b33` | Cards and documents |
| Alternate surface | `--bg-card-alt` | `#f1f3f5` | `#23242c` | Secondary panels |
| Primary text | `--text` | `#2a2b33` | `#f8f9fa` | Headlines and body text |
| Secondary text | `--text-secondary` | `#6c757d` | `#ced4da` | Supporting copy |
| Tertiary text | `--text-tertiary` | `#adb5bd` | `#adb5bd` | Labels and muted metadata |
| Border | `--border` | `#dee2e6` | `#34353f` | Surface separation |
| Brand | `--primary` | `#00cd80` | `#00cd80` | Interactive emphasis and focus |
| Brand pressed | `--primary-pressed` | `#00a866` | `#66deb1` | Active controls |
| Brand soft | `--green-50` | `#e6faf2` | `#e6faf2` | Gentle branded backdrop |
| Warning | `--warning` | `#f5a623` | `#f5a623` | Caution status |
| Danger | `--danger` | `#f03e3e` | `#f03e3e` | Destructive status |

### Rules

- Use semantic tokens only; raw values remain defined in `src/styles/base.css`.
- Brand green signals an actionable or reassuring state, never decoration alone.
- The site supports light and dark themes through semantic-token remapping.

## 3. Typography

### Scale

| Level | Size | Weight | Line height | Usage |
|---|---:|---:|---:|---|
| Display | 32px | 800 | 40px | Marketing and primary page heading |
| H1 | 24px | 800 | 32px | Page and section heading |
| H2 | 20px | 800 | 28px | Section heading |
| H3 | 18px | 700 | 26px | Card heading |
| Body | 16px | 400 | 24px | Default copy |
| Small | 14px | 400 | 20px | Supporting copy |
| Caption | 12px | 500 | 18px | Labels and metadata |

### Font Stack

- Primary: `Pretendard Variable`, `Apple SD Gothic Neo`, `Noto Sans KR`, system sans-serif.
- Mono: system monospace only when code is displayed.

## 4. Spacing & Layout

### Base Unit

All spacing is a multiple of 4px: `--space-xs` (4px), `--space-sm` (8px), `--space-md` (12px), `--space-lg` (16px), `--space-xl` (20px), `--space-2xl` (24px), `--space-3xl` (32px), `--space-4xl` (40px), and `--space-5xl` (48px).

### Grid

- Content width: use `min()` with a 16px mobile gutter and 32px desktop gutter. The compact status panel uses `--content-narrow` (480px).
- Responsive breakpoint: 768px is the primary compact-to-wide transition.
- Full-height screens use `min-height: 100dvh`.

## 5. Components

### Branded status panel

- **Structure**: semantic `main` with a compact brand mark, heading, supporting text, and legal link.
- **Spacing**: `--space-md` through `--space-5xl`.
- **States**: static status only; the legal link has hover, active, and `:focus-visible` states.
- **Accessibility**: one `h1`, readable copy, a descriptive link, and visible keyboard focus.
- **Motion**: no decorative animation; reduced motion requires no alternate behavior.

### Site header

- **Structure**: branded home link, language/theme controls, optional app CTA.
- **States**: default, hover, active, focus-visible, and dark theme.
- **Accessibility**: icon controls provide text labels through `aria-label`.

### Company and product introduction (`/`)

- **Source**: `src/components/landing/`, `src/styles/landing.css`. Copy lives in
  `landingCopy.ts` (Korean and English); every number and claim must come from the
  startup-credits fact sheet. No user, download or revenue figures and no "launched" wording
  (`landingCopy.test.ts` guards this).
- **Look**: follows the app's Photo Glass / PRO screen rather than the catalog tokens above:
  black page in dark, white page in light, `#1c1c1e` / `#f2f2f7` cards with hairline borders,
  inverse pill for the primary action, app brand green `#2bb665` (light text uses `#1e7f47`
  for contrast) for links and emphasis only. No gradients or colour fills; the only shadow is
  the hero phone's depth shadow, and the page tint shifts (flat `--lp-tone-soft` /
  `--lp-tone-green`) are motion-only.
- **Structure**: value line → problem/solution → five key features → real app screens →
  seven languages → safety principles → launch status (numbered-circle timeline, same states
  as the app `StepList`: done / now / todo) → contact. Food and ingredients use emoji.
- **Language**: `?lang=ko|en` link wins, then the stored site language, then the browser
  (anything not Korean → English). Switching writes the shared `language` key so the recipe
  pages follow. `?theme=light|dark` opens a fixed theme.
- **Motion** (owner request 2026-12-03 — calm, detailed scroll motion; `useLandingMotion.ts`,
  pure maths in `src/lib/scrollMotion.ts`): only `transform` and `opacity`, expo-out easing
  that never overshoots, no bounce or rotation, nothing that changes layout (CLS 0).
  - Hero: kicker → headline lines → body → actions → stores fade up 14px, 70–80ms apart
    (CSS keyframes, 760ms); the phone rises in, the "My fridge" card follows.
  - Scroll depth: while the hero scrolls away the phone sinks 48px and scales to 0.955, its
    shadow layer fades, the card in front drifts up 28px.
  - Reveal: every section's kicker → title → lead, then its items, fade up 18px (14px on
    phones), 820ms, 80ms apart (capped at 480ms) — the same rhythm in every section.
  - Facts count up once (1.4s, ease-out); the real value stays in the text, the count is an
    `aria-hidden` layer over it, so width and screen readers are unaffected.
  - App screens: as a carousel (≤1080px) the snapped capture is full size and the others step
    back (scale 0.96, dimmed), with a small position track; as a row (wide screens) the focus
    moves across the captures with the page scroll.
  - Launch timeline: the rail fills and the done / current circles light up as it passes the
    screen; the rail into the future step stays grey.
  - Page tint cross-fades (900ms) to a soft grey under App screens and a faint green under
    Launch status; a 2px reading-progress line runs along the header's bottom edge.
  - Controls keep their 180ms opacity/scale feedback. Without the script, under reduced
    motion, or in print the page is the finished static page (all content visible, timeline
    filled). Motion measures layout only after the first paint (no forced layout at load).
- **Contact**: `LANDING_CONTACT_EMAIL` is the company address `support@keep-cook.com`
  (set by the owner 2026-12-02), shown in both languages as a `mailto:` link; `null` falls
  back to a placeholder. It is the only e-mail address the bundle guard allows; any other
  address (personal, gmail, look-alike) fails the build.
- **Link previews**: description, Open Graph and Twitter tags come from `src/lib/siteMeta.ts`
  and are written into the static HTML at build time (crawlers do not run JS):
  `index.html` = English (default, for credit reviewers), `index.ko.html` = Korean, served
  for `/?lang=ko` by `public/_redirects`. Preview cards (1200×630, same dark tokens) are
  rendered from `scripts/og/og-card.html` with `scripts/og/render-og.sh`.
- **Search (2026-12-03)**: public pages (`/`, `/privacy`, `/terms`) may be indexed:
  `robots.txt` allows all and points to `sitemap.xml`; each language has its own canonical.
  Pages behind the pre-launch card get `X-Robots-Tag: noindex` from `netlify.toml` and a
  robots meta from `PrelaunchPage`.
- **Company facts**: `src/lib/companyInfo.ts` (팔미에랩 / Palmier Lab, representative,
  address, e-mail). `null` values render as a visible dashed ［확정 필요］ / ［TO CONFIRM］
  mark (`.lp-tbc`), never a guess. The guard also bans the misspelling "Palmeir".
- **Launch-news form**: Netlify Forms (`launch-waitlist`), required consent checkbox,
  honeypot; a hidden static copy in `index.html` lets Netlify detect it. Field names live in
  `src/lib/waitlistForm.ts`.
- **Legal pages**: `/privacy`, `/terms` render `src/content/legal/*.md` (Korean and English)
  with a small safe Markdown subset (`src/components/legal/legalMarkdown.tsx`) under a
  "시행 전 초안 / Draft, not yet in effect" banner.
- **Public scope before launch**: `/`, `/privacy` and `/terms` are open. Catalog, recipe
  detail, install and support render the pre-launch card (with a link back to `/`) and are
  not imported by `App.tsx`, so their code (and the legacy privacy page) is not in the
  bundle. `npm run build` runs
  `scripts/check-public-bundle.mjs`, which fails on legacy contact details, the unconfirmed
  store link, the Render API host or API paths (`scripts/public-bundle-forbidden.json`).
  The introduction reads language through `src/lib/languageStorage.ts` only, never the API
  client.

## 6. Motion & Interaction

Use 150ms ease-out for control feedback and 200ms ease-in-out for surface transitions. Animate only opacity, transform, or filter. Respect `prefers-reduced-motion`; nonessential movement is omitted.

## 7. Depth & Surface

The strategy is mixed: soft tonal shifts establish page layers, with `--border` for durable document separation and `--shadow-card` only for elevated interactive cards. Rounded corners use the existing radius scale from 8px through 50px.

## 8. Accessibility Constraints & Accepted Debt

### Constraints

- Target WCAG 2.2 AA: 4.5:1 contrast for body text, visible focus, semantic landmarks, and keyboard-reachable links and controls.
- Support `prefers-reduced-motion` and the app's existing light/dark theme behavior.

### Accepted Debt

| Item | Location | Why accepted | Owner / Exit |
|---|---|---|---|
| Legacy policy company name and contact details | `src/components/PrivacyPolicyPage.tsx` | Legal copy must be confirmed by the owner before alteration | Update only with confirmed legal entity details |
