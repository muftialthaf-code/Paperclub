# Paperclub design system

The single reference for visual design, layout and UX. Update it whenever a token or pattern is added.

## Character

Modern, bright and playful. A cool white canvas, a night-blue header and hero, vivid gradients and bold sans type. Big readable type, generous spacing, rounded cards, one clear action per screen. It must feel like a night out with friends and an afternoon with the family alike: the same visual language for every audience and level (Hard is never a different "serious" skin). Everything works one-handed on a phone around a table.

The earlier warm "paper-and-pen" look (ivory background, serif headings, hand-drawn cartoon game art) has been replaced by this theme. Do not reintroduce beige backgrounds, serif headlines or cartoon illustrations.

## Tokens (`src/style.css`, the "Modern theme" block at the end of the file)

| Token | Value | Use |
|---|---|---|
| `--paper` | `#f4f5fb` | page canvas (cool white) |
| `--surface` | `#ffffff` | cards, inputs, dialogs |
| `--ink` | `#0e1530` | text |
| `--muted` | `#566079` | secondary text (at least 4.5:1 on white and the canvas) |
| `--line` | `#e2e5f0` | borders, dividers |
| `--night` / `--night-2` / `--night-line` / `--on-night` | `#0b1020` / `#151b3a` / `#232a52` / `#c8cde4` | header, hero band, tab bar, footer-style surfaces and the text on them |
| `--indigo` `--violet` `--magenta` `--rose` | `#4f46e5` `#7c3aed` `#c026d3` `#e11d48` | brand accents and gradients |
| `--grad-brand` | indigo → violet → magenta | primary buttons, active tabs, banners, numerals |
| `--grad-hot` | rose → magenta | the one hot call to action per screen (hero, quick play, "Let's play") |
| `--coral` | `#c63520` | small accents on light surfaces (selected states, the wordmark asterisk) |
| `--teal` | `#0f766e` | positive accents |
| `--mint` `--lavender` `--peach` `--butter` | `#dcf7f1` `#ebe8ff` `#ffe6df` `#fff1c2` | soft fills |
| `--font-display` | system UI sans stack | headings, wordmark and body (Tajawal for Arabic) |

White text on `--grad-brand` and `--grad-hot` is 4.7:1 or better at every stop. Never put white text on a gradient stop lighter than that.

Type: heavy sans (weight 800, tight tracking) for headings and the wordmark, the same sans for body, Tajawal for Arabic with no letter-spacing. Buttons: `.primary` (brand gradient), `.secondary` (white, outlined), `.text-button`. Pills and chips are fully rounded; cards are 22–28px radius with soft shadows.

### Brand identity

- **Name:** Paperclub (lowercase `paperclub` in the wordmark). Tagline: "Make room for play." / "خلّونا نلعب مع بعض."
- **Logo mark:** a white paperclip with a yellow spark on the brand gradient squircle. One drawing in `src/brand.ts` (`markSvg`, `CLIP_PATH`, `sparkPath`), used by `src/BrandMark.tsx` (`BrandMark`, `BrandName`), the app icons, the certificate and the printed QR card footer. Do not redraw it elsewhere; import it.
- **Wordmark:** heavy sans (weight 800, tracking about -0.055em), lowercase, always next to the mark. In Arabic pages the wordmark stays left-to-right Latin.
- **Where it appears:** site header, footer, game header, vendor dashboard header, game-finish screens and the Clubhouse certificate. White-label venue pages show only the venue's own name (no Paperclub mark in the header); "Powered by Paperclub" stays in the footer.
- **Files in `public/`** (regenerate all with `NODE_PATH=$(npm root -g) npx tsx scripts/brand-assets.ts`; the share image needs Playwright and Chromium): `icon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (artwork inside the 80% safe zone) and `og-image.png` (1200 × 630 share card).
- **Share tags:** `index.html` carries `og:*` and `twitter:card` tags. `og:image` is currently the relative path `/og-image.png`; link previews on WhatsApp, X and Facebook need an absolute URL, so set it to `https://<your domain>/og-image.png` once the public domain is fixed.
- **Colour use:** the mark and `--grad-brand` are the brand's signature; `--grad-hot` is for the single main call to action; the night blue (`--night`) anchors headers and the install icon background.

### Game tiles (replace the old cartoon art)

`src/GameTile.tsx`. Each game gets a gradient (8 tones, picked from its id), one of four abstract shape patterns and one large glass-badge icon from `GameGlyph.tsx`. To add a game, add a line to the icon map in `GameGlyph.tsx`; the gradient and pattern follow automatically. Tiles are decorative (`aria-hidden`); the card's title and buttons carry the meaning.

### Home hero and player profile (adapted from free MotionSites designs)

Visual direction taken from two free MotionSites designs, **Verra** (community and events hero) and **Latteloop** (dark glass profile screen). We implemented our own code from their style descriptions, recoloured to the Paperclub palette; no code or media was copied.

- **Hero** (`src/HeroRing.tsx`, `src/HeroHeadline.tsx`, `.hero-verra` in `style.css`): a glowing ring of curled fins drawn live on a canvas, cropped by the top of the hero, with "Make room for" in its open centre and one giant gradient word below that types itself through four words. One design unit `--u` (phones: width / 600, larger screens: `min(1px, width / 1052)`) sizes both the CSS and the canvas, so the two stay aligned. The headline words are chosen by language inside `HeroHeadline.tsx` (Arabic words carry their own "ل" so the phrase reads naturally). The ring is decorative (`aria-hidden`); a visually hidden word keeps the heading complete for screen readers.
- **Motion rules:** reduced motion shows one still ring frame and a static word. The ring pauses when the tab or hero is off screen, uses fewer fins on phones, and switches itself to a lite mode (fewer fins, 1x resolution) if the first frames run slowly. It does nothing where canvas or the observers are missing.
- **Player profile** (`.profile-hero` in `style.css`, markup in `Clubhouse.tsx`): a dark glass hero whose glow takes the profile's own colour, a large avatar, an awards pill that jumps to the trophy cabinet, three stat cards and a favourite-game card with its game tile. All numbers come from the real profile data.

### Venue (white-label) pages

Venue pages keep a light header and use `--venue-primary` and `--venue-background` for tiles, buttons, tabs and accents instead of the Paperclub gradients. Never hard-code a venue's colours.

### Type scale and targets (added in the design polish)

Root font size is 16px. Nothing renders below **12px** (labels, eyebrows, tags and card metadata are 12–13px; card descriptions and helper text 14px; body 15–16px). Arabic body text is at least 15px in cards. Interactive targets are at least 44 × 44px: the favourite heart keeps a 32px visual circle inside a 44px hit area, the language switch buttons, tab-bar buttons, score steppers and close buttons are all 44px or more. Extra tokens: `--coral-deep` (hover for the coral call to action) and `--band-lavender` / `--band-peach` (full-bleed section bands).

### Patterns added

| Pattern | Where | Notes |
|---|---|---|
| Coral call to action | `.hero-buttons .primary`, `.quick-banner .primary` | One per screen; white on `--coral` is 4.9:1. Everything else stays ink. |
| Section bands | `.collection-entry`, `.how-preview` | Full-bleed via a 100vw `::before`; keeps `scrollWidth` equal to the viewport. |
| Game glyph | `src/GameGlyph.tsx`, `.game-glyph` | One lucide icon per game id, top-start of the card art. Add a line to the map when a game is added. |
| Phone card | `.game-card` at 560px and below | One card per row: art column on the left (start side), text on the right, heart at the top end. |
| Bottom tab bar | `src/TabBar.tsx`, `.tab-bar` | Phones only (700px and below). Uses existing translated labels. Guest venues get Game Library, Quick Play, How to Play. Business and Host sign in live in the hamburger menu on phones. |
| Language bar | `.language-toggle` | A slim 44px bar at the top of the page (absolute, not floating). Content sits at the inline end. |
| Sticky start button | `.setup-modal .primary.wide` | Stays visible at the bottom of the setup dialog while the form scrolls. |
| Compact accordions | `details.business-card` | Collapsed dashboard sections are one row with the marker visible. |

Motion is limited to a card fade-in, a card lift on hover (devices with hover), a twinkling star and a pop on the finish icon. All are disabled under `prefers-reduced-motion`.

Breakpoints already in use: 1450, 1050/1000, 900, 700/650 and 360 px. Mobile is the primary target; test 390 × 844 first.

## Non-negotiables

1. **Mobile first, no horizontal scroll.** `document.documentElement.scrollWidth` must not exceed the viewport at 360, 390, 768 and 1440 px.
2. **Bilingual and RTL.** English and Saudi Arabic are first-class. Use logical properties (`margin-inline`, `padding-inline-start`, `text-align:start`) rather than left/right. Check every change with `dir="rtl"`. Arabic text can be 20–30% longer; never fix widths to English copy.
3. **Every visible string is bilingual.** Use `tx("…")` with a pair in `src/i18n/uiPairs.ts`, or `b('English','العربية')` in the business area. `node tests/bilingual.mjs` must report zero missing catalogue entries.
4. **Accessible.** Text contrast at least 4.5:1 (3:1 for large text and UI boundaries). Visible focus (`outline-color: var(--teal)`). Touch targets at least 44 × 44 px. Real buttons and labels, ARIA only where HTML cannot express it. Respect `prefers-reduced-motion` (already global).
5. **Tenant theming through variables only.** Venues set `--venue-primary` and `--venue-background` (validated for contrast on the server). Never hard-code a venue's colours, names or logo into shared components. Fall back to the Paperclub tokens when the variables are absent.
6. **No decorative controls.** A button, toggle or setting must do something real. Do not add placeholder UI.
7. **Children first.** Plain language, large targets, no dark patterns, no countdown pressure outside actual game timers.

## Printable venue card (QR card)

Venues print this and put it on every table, so it is the product's sales pitch. Code: `src/business/qrCard.ts` (generator), `src/business/QrCardPanel.tsx` (preview and downloads), shown inside `QrItem` in `LocationPanel.tsx`. Test: `tests/qr-card-browser.ts`.

- **Sizes:** A5 portrait (table card, 148 × 210 mm) and A4 portrait (poster). One layout drawn in millimetres on an A5 canvas and scaled for A4. The colour card sits 4 mm inside a white page, so a home printer's unprintable edge never cuts the design; all content is at least 8 mm from the paper edge.
- **Venue brand leads:** `primary` and `background` from the published brand (else the draft), the logo when there is one (fetched with the dashboard session and embedded as a data URL), otherwise the venue name set large in Georgia. Arabic names switch to Tajawal bold and right-to-left. Never hard-code a venue's colours or name.
- **The QR is sacred:** dark modules (`#111827`) on a flat white panel with a 4-module quiet zone, error correction Q, drawn as vector paths, at least 4 cm wide on A5 (about 5.6 cm in practice). No gradient, tint, logo or doodle ever touches the panel. It encodes `location.origin + '/q/' + token`.
- **Copy:** fixed, bilingual, equal prominence. Headline "Make room for play." / "خلّونا نلعب مع بعض." and three steps (scan, ask the team for today's six-digit code, play together, no app, no account). Each language has its own direction. It never prints the daily code and makes no price, prize or data claims. The Arabic needs a native reader's review.
- **Playful cues, restrained:** a hand-drawn underline, four-point sparkles, a dashed paper-cut frame and the Paperclub asterisk. They use coral when it has 3:1 contrast on the venue background, otherwise the venue's primary colour.
- **Type:** nothing below 9 pt at A5 (3.2 mm). Georgia for headings, Arial for body, Tajawal for Arabic. Tajawal is embedded in the SVG so the PNG export renders with the real shapes.
- **Downloads:** self-contained SVG (fonts and logo embedded, no external references), PNG at 300 DPI (1748 × 2480 px A5, 2480 × 3508 px A4, stamped with 300 DPI metadata), and a browser "Print or save as PDF" action at exact paper size.
- **Disabled QR:** a red warning and a greyed, outlined preview in the dashboard. The card itself never shows the state.

## Where things live

| Area | Files |
|---|---|
| Global styles and tokens | `src/style.css` |
| Business, admin and venue styles | `src/business/business.css` |
| Guest venue experience | `src/business/VenueExperience.tsx`, `VenueHome.tsx` |
| Vendor dashboard | `src/business/BusinessApp.tsx`, `LocationPanel.tsx`, `DefaultsPanel.tsx`, `ChainReport.tsx`, `LayoutEditor.tsx` |
| Games and setup screens | `src/main.tsx`, `src/GameGlyph.tsx`, `src/TabBar.tsx`, `NoPropsSetup.tsx`, `NoPropsGame.tsx`, `Scattergories.tsx`, `SpeedDrawing.tsx` |
| Vendor dashboard | `src/business/BusinessApp.tsx`, `QrCardPanel.tsx`, `qrCard.ts`, `LocationPanel.tsx`, `DefaultsPanel.tsx`, `ChainReport.tsx`, `LayoutEditor.tsx` |
| Games and setup screens | `src/main.tsx`, `NoPropsSetup.tsx`, `NoPropsGame.tsx`, `Scattergories.tsx`, `SpeedDrawing.tsx` |
| Clubhouse and accounts | `src/Clubhouse.tsx`, `FamilyAccounts.tsx`, `ParentLogin.tsx` |
| Translations | `src/i18n/uiPairs.ts`, `src/i18n/translate.ts` |

The JSX is dense (long single lines). Make small, targeted edits.

## Verifying a design change

```bash
npm run build:railway                       # type-check and build
npm test && node tests/bilingual.mjs        # unit and translation checks
TEST_DATABASE_URL=… BROWSER_OUTPUT_DIR=/some/dir CHROMIUM_PATH=/opt/pw-browsers/chromium \
  npx tsx tests/venue-home-browser.ts       # real Chromium, mobile + Arabic screenshots
```

Browser tests need a dedicated local PostgreSQL (never the production database). Take screenshots at 390 × 844 (mobile), 768 × 1024 (tablet) and 1440 × 900 (desktop), in English and Arabic, before and after.

## Terminology

The person running a game, or owning a family account, is the **host**: they may be a parent, a friend, a grandparent or a café guest. Say "host" in gameplay, rules, guides and account screens (Arabic: المضيف). Only the certificate email, which is addressed to a child's parent or guardian, says "parent or guardian" (ولي الأمر). `src/wording.test.ts` guards gameplay text.
