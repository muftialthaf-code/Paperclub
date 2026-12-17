# Paperclub Business — owner and venue operations

This release extends the existing Railway app. Billing is deliberately deferred. No duplicate Railway app, database or paid email service is required.

## Routes and first use

- `/business`: public introduction, business sign-in and vendor dashboard.
- `/admin`: protected platform-owner console.
- `/business/help`: bilingual venue operating guide.
- `/business/invite#TOKEN`: private, seven-day staff invitation link. Tokens are hashed in the database and accepted only by the matching verified email.
- `/venue/LOCATION-SLUG`: permanent, branded guest page and daily-code entry.

The owner allowlist is supplied through `PLATFORM_OWNER_EMAILS` in Railway Variables. It must contain only the actual platform owner's verified email(s). This is not a first-registrant-admin mechanism. Parent/family accounts stay separate from business permissions.

Sign in, enable an authenticator under Account security, save the recovery codes, then unlock the owner console with a current code. Owner management unlocks last 30 minutes and are tied to the current server session. Google login alone does not unlock management. Recovery codes can be used to sign in and to unlock the console if the authenticator is lost. After unlocking with recovery, use Account security → Replace a lost authenticator; complete new enrollment before owner access resumes. Already-enabled owner-factor changes and secret/recovery retrieval require a current management unlock.

## Onboard a venue

1. The vendor signs in and requests business access, or the owner creates a business and shares its owner invitation link. Invitations are not emailed automatically.
2. Activate the business in the owner console. Set an optional access end date; a blank end date means no scheduled expiry. These are manual access controls, not automated billing.
3. Create each location with its own permanent URL slug.
4. Save branding, a raster logo, English/Arabic welcome messages and enabled games as a draft.
5. Submit selected themed prompts and request publication review.
6. Use the owner review queue to review locations and approve or reject prompts. Approve and publish branding separately.
7. Download a QR code or bilingual printable SVG table card. Display the current daily code separately inside the venue.
8. Test the code, games, languages and expiry on real phones before inviting guests.

Each business can have owners, managers and staff. Owners manage staff invitations; managers edit locations; staff view codes, QR material and aggregate reports. A manager/staff assignment can be limited to one location. Location-scoped managers cannot create branches or read business-wide audit records. While a business is pending, suspended or past its access end date, its users can still sign in and read their dashboard, staff list and audit history, but every change (locations, invitations, drafts, prompts, logos, code replacement, session revocation) is refused with `business_inactive`; only the unlocked platform owner can act. The guest-visible venue name is the published brand's display name, so a manager's edit to the location name reaches guests only after the owner reviews and publishes it. Each business must retain an owner. Platform owners can manage all businesses only after authenticator unlock.

## Branding and selected prompts

The same game engines, rules, timers and scoring serve every venue. Name, logo, accessible colours, welcome messages and game selection are configurable. Logos uploaded for a location (as the dashboard always does) are readable and usable only by that location's team; logos from before `0003_logo_location.sql` stay shared across their business. Logos are limited to 1 MB input, decoded and resized to at most 512×512, stripped of metadata and stored as PNG in PostgreSQL. SVG uploads and remote logo URL fetching are not accepted. Background colours must remain light and readable; contrast is validated server-side.

Brand drafts are private. Publishing copies the reviewed draft into the live snapshot; later edits do not immediately replace the published branding. A vendor can restore published branding into a draft. Code timing settings apply when saved and are labelled separately from publication.

Custom text prompts currently support Speed Drawing, The Impossible Drawing, Invent Something, Table Topics, Convince Us and What Would You Do? Structured word/cipher/puzzle games retain their validated libraries. Prompts are scoped to location, game, English/Arabic and difficulty. Easy/Medium remain for children; Hard remains for adults. Duplicates are rejected. Pending/rejected submissions may be edited; approved material must be revised as a new submission, preserving the existing approved copy until an owner chooses what to approve/reject.

Approved prompts are fetched only after guest access is verified. Eligible text games mix approved custom prompts with standard content. The first themed drawing deck includes matching custom subjects, then retains the existing non-repetition shuffle behavior. No AI service is used.

## Daily codes and guest sessions

Defaults: `Asia/Riyadh`, rotation from **06:00**, new code every **exact 24 hours**. The rotation hour is configurable per location. There is **no play-time limit**: a guest session lasts until the end of the daily code window it was opened in, so access is controlled only by the 24-hour code. (`session_minutes` remains in the database for compatibility but is ignored.) A fixed UTC anchor enforces the exact 24-hour requirement; daylight-saving regions can see their wall-clock hour shift at a seasonal clock change. Riyadh has no DST.

Codes are six random digits (never all-identical or in sequence), with a keyed verifier and encrypted dashboard retrieval. Entries still accepted for a code created before this change (eight characters) end when the dashboard next reads the code, which re-issues it as six digits. Code generation is atomic across concurrent requests. Codes are not placed in permanent QR links, analytics URLs or audit details. Because six digits are easier to guess than eight characters, failed entries are limited per IP, and 300 failed entries across a location within 15 minutes **replace the daily code automatically** (audited as `code.auto_replaced`); guests already playing keep their sessions.

Replacing a leaked code stops new entries with the old code. Existing guest sessions keep their original expiry, including across daily rotation. An explicit End all guest sessions action revokes them. Business suspension, location suspension or expired business access also prevents guest API access.

Failed-entry limits apply per location and hashed edge-provided IP; valid entries do not consume that failed-attempt allowance, so a venue's shared Wi-Fi is not capped at a handful of guests. Guessing is rate-limited. The app trusts Railway's proxy client-IP headers, not arbitrary account identity headers.

Guest cookies are HttpOnly, SameSite Strict, Secure in production, scoped to the relevant venue API path and stored only as random-token hashes in PostgreSQL. Client timers use a monotonic elapsed clock derived from server timestamps, not the editable device wall clock. The guest page revalidates every 30 seconds and on focus/connection return. Expiry, failed revalidation or offline events clear themed content and unmount the game. Administrative revocations become visible by the next revalidation (up to 30 seconds for an already-open screen); API operations are denied immediately.

A daily code can still be shared or re-entered from home until it rotates. This design is not proof of physical presence. Screenshots or content already seen cannot be recalled. Standard public Paperclub games remain a separate public offering; restaurant access restricts its branded experience and venue-only prompts, not the existence of the public game engines.

## Privacy, caching and reports

Guest play uses isolated, in-memory game/roster state. It does not load signed-in family accounts, display saved family profiles or write venue prompts/player names to localStorage. Guest reporting does not collect player names, written answers, family IDs or personal scores.

All business and venue APIs use `private, no-store`. The service worker excludes `/api/`, `/business`, `/admin`, `/venue` and account/auth paths. Cache v3 retires older public caches. A private-API worker handshake runs before business requests. Public offline play remains separate; venue access requires connectivity.

Reports are per authorized location, for 7/30/90 days:

- Page loads are venue entry-page loads, not unique people.
- Sessions are successful code entries creating a guest session, not verified restaurant visits.
- Starts are game runs reported by the client and de-duplicated by run ID.
- Completions are explicit host reports or existing game-finished events, de-duplicated per run. They are not independently adjudicated prizes or scores.
- Failed code entries are aggregate counts.

CSV export contains game labels and aggregate counts only. These numbers do not demonstrate returning customers, revenue uplift or physical presence. Pair them with real pilot feedback. A visit-passport/identified-return-visit system is not included in this release.

Vendor dashboards expose only their business/location data. The owner customer list provides account identity/status and family counts, not private child rosters/results. Suspending a customer blocks private family/business access; public anonymous play remains available. Owner allowlist accounts cannot be suspended from this screen. Account/family hard deletion is not implemented by the business console; fulfill support requests through a reviewed process with the owner.

Important admin actions have actor, business, target and timestamp audit records. Codes, invitation tokens, authenticator secrets and guest tokens are not written to audit details. Team invitations are shared by the authorized user; the system does not silently send external email.

## Schema, operation and recovery

`0002_business.sql` is additive. Keep applied migration checksums immutable. Better Auth's pinned two-factor plugin adds its own additive schema through the existing pre-deploy auth migration runner. The production health endpoint now checks both family and business/auth core tables.

The existing production flow remains:

```sh
npm ci
npm run build:railway
npm run db:migrate:railway
npm start
```

Do not run migrations manually against production merely to test; Railway pre-deploy handles the new release. Back up the existing database before future destructive/schema work. Use Railway's database backup controls and verify restore procedures in an isolated environment. No production dump is stored in this repository and no customer data is seeded by this release.

Housekeeping runs on server startup and daily with an advisory lock. It removes old rate-limit/step-up rows, expired unused invitations, game/guest-access event data beyond the documented 90-day horizon, and unreferenced logos older than 30 days. It never deletes customers, private families, businesses, published content or audit history. It can also run via `npm run maintenance:railway` in the configured service environment. Avoid manually exposing secrets while invoking operational tools.

Server errors return generic responses; production logs omit request bodies, secrets and private records. Health checks, deploy logs and Railway metrics remain the operational monitoring path. Vendor and owner audit screens provide application-level change history.

## Verification and remaining owner work

Run the PostgreSQL suite against a dedicated test database, not production:

```sh
TEST_DATABASE_URL='postgresql://LOCAL_TEST_DATABASE' npm run test:railway
npx tsx tests/business.ts
# After building dist, with Chromium installed and the local test database:
TEST_DATABASE_URL='postgresql://LOCAL_TEST_DATABASE' CHROMIUM_PATH=/usr/bin/chromium npx tsx tests/business-browser.ts
npm test
npm run test:accounts
npx tsx tests/parent-login.ts
npx tsx tests/accounts.ts
npx tsx tests/account-cache.ts
node tests/bilingual.mjs
npx tsx scripts/check-ui.ts
npm run build:railway
```

The business integration suite exercises real verified accounts/TOTP/recovery, owner protections, tenant and staff isolation, draft approval, logo processing, code windows/concurrency/replacement, session expiry/revocation, shared-Wi-Fi valid entries, reports and safe retention. A real Chromium pass additionally exercised owner authenticator enrollment/unlock, vendor daily-code/branding screens, phone-sized guest entry and themed play, Arabic switching and horizontal-width assertions. This caught a Node adapter response-header issue; the server now uses native Request/Response objects so guest cookies survive real HTTP delivery. Screenshots were inspected for the tested desktop and phone viewports. This does not certify physical iOS/Android behavior.

The UI journey suite exercises business second-factor login, vendor draft/prompt workflows, bilingual rendering, themed guest play, report events, private-family isolation and content removal after revocation. Existing engine and bilingual regressions remain applicable.

The owner must personally enroll their authenticator and save recovery codes. Real venue branding/prompt approval, physical QR printing/scanning, real-device visual/audio acceptance, actual restaurant pilot feedback, native Najdi editorial acceptance and product-specific legal/contract review remain owner-led launch steps. Billing/payment-provider integration is intentionally deferred until the end, as requested. Do not claim these human acceptance steps passed from automated tests.


## Organisation defaults, branch inheritance and homepage layout

A business owner can maintain **organisation defaults**: brand colours, shared logo, welcome messages, the game list and the homepage layout (featured game, up to eight tenant-named categories, an optional bilingual promotional message). Defaults are a private draft until the platform owner publishes them, like branch branding.

Each location chooses, per group, whether to **follow** the defaults (colours, logo, welcome messages, game list, homepage layout). Inheritance is resolved when guests load the venue (`effectiveBrand`), so re-publishing the defaults updates every branch that follows them immediately, while branches that do not follow them are untouched. A branch's display name, timing, prompts and QR codes are always its own. Existing locations inherit nothing. The shared logo must be a business-wide asset; branch-specific logos stay private to their branch.

Guests see the optional promotional banner, the featured game and the venue's category chips on the library page; the existing search and filters remain. Categories only list games the venue has enabled.

## Staff tap tag (today's code without a laptop)

Cafés often have no laptop at the counter. Each location can have **one staff tap tag**: an NFC sticker (or a printed QR) kept **behind the counter**. Tapping it opens `/t/<token>`, a page that shows **today's six-digit code in large type** with the café's name and when it changes. Staff read it out to guests, who type it in as usual. The tables keep their normal QR codes, which are unchanged.

* **No login.** Whoever holds the tag, or has its link, can read the code. This is deliberate: the café keeps the tag where guests cannot reach it. If the tag is photographed or shared, the code can leak. The risk is that people outside the café could play and inflate the numbers. No names or scores are stored.
* **Always today's code.** The page shows the current code, the same as the dashboard. It follows the 24-hour rotation, and replacing the code from the dashboard shows the new one at once. The page is never cached and is marked `noindex`.
* **Only a random token in the link.** The link never holds the code. It is `<origin>/t/<22 random characters>`. Tokens are not written to the audit trail.
* **Dashboard (Codes & QR).** Managers and owners can create the tag, **disable** or **enable** it, and **replace** it. Replacing stops the old link for good, so a lost or leaked tag is fixed by writing the new link to a new sticker. Staff can see the link and how many times it was opened today and in the last 7 days.
* **Limits.** One live tag per location. Repeated opens from one phone are rate limited. An unpublished location, a suspended business or a disabled tag shows a neutral "not active" page with no code.
* **Audit.** `staff_tag.created`, `staff_tag.replaced` and `staff_tag.updated`.

### Writing the NFC sticker

1. In the dashboard, open **Codes & QR**, then **Staff tap tag**, and create the tag. Tap **Copy link**.
2. On a phone, open a free NFC app (for example NFC Tools) and write the link to a blank **NTAG213/215** sticker as a **URL / website** record.
3. Test it: hold a phone to the sticker. The code page should open. Then **lock** the sticker so it cannot be rewritten.
4. Stick it behind the counter. iPhones from the XS onward read it automatically. On Android, NFC must be switched on. A printed QR of the same link is a fallback.

## Permanent QR identity (one per venue)

Every location gets **one** venue QR automatically when it is created (existing locations get theirs the first time a team member opens Codes & QR). The code is a random 128-bit token resolved at `/q/<token>`: it redirects to the venue page and never contains the slug, so branding, links or domains can change without reprinting. It can be disabled, re-enabled or replaced; a replaced code stops working permanently. Scans are counted per day (aggregate only). Guests still need the daily code to play. The original `/venue/<slug>` link keeps working for anything already printed. Inactive businesses, unpublished or suspended locations and disabled codes show a neutral "not active" page that names no tenant. A location must be **approved and published** before its QR opens. Table-level QR codes are no longer offered in the dashboard; the API still accepts and resolves them so nothing already printed breaks. Organisation-level QR codes that list several branches were not built (a public branch picker would expose the branch list).

### Printable QR card

The location's Codes & QR tab offers a bilingual card in A5 (table card) and A4 (poster): PNG at 300 DPI, a self-contained SVG, or the browser's print / save-as-PDF. It uses the venue logo (or the venue name set large), the venue's brand colours, a dark-on-white QR with a full quiet zone, and fixed English and Saudi Arabic copy. The daily code is never printed. The Arabic copy needs a native Najdi reader. Georgia is a system font and cannot be embedded; machines without it fall back to Times. Test a real print on both sizes and scan it from a metre away before printing many copies. `tests/qr-card-browser.ts` checks 24 card variants, decodes the exported QR (dev dependency `jsqr`) and exercises the dashboard.

## Logo, colours and menu

Uploading a logo saves it to the draft immediately and **chooses the brand colour and a soft background from the logo** (the dominant saturated colour, darkened until it meets the same contrast rules the server enforces; neutral logos fall back to a dark slate). The colours stay editable. The guest page shows the logo centred at the top, above the venue name and welcome message.

Venues enter their **menu** as drinks, food and desserts (one item per line, optional Arabic name after a vertical bar). The menu is part of the branding draft, so it is reviewed and published with it. Guests meet the items mixed into Would You Rather and Take a Side (pairs of the same kind), the 5-Second Challenge (ingredients), Table Topics, Convince Us, Don't Say Yes or No, Word Association, Rapid Fire, Categories Countdown, Doodle Detective and Speed Drawing, about three prompts in ten while a menu exists, never repeating within a session. Menu words stay in the guest's browser memory only. Opposite Answers is not personalised because it needs verified correct answers.

## Consolidated reports

Owners and unscoped team members can compare all branches of their business for 7, 30 or 90 days: page visits, QR scans, code entries, game starts and completions, completion rate, and the most started games, with CSV export. Counts are aggregate and carry no guest, family or answer data. Location-scoped staff and managers keep their per-location report only.

## Tenant isolation

Isolation is enforced in the API on every request (membership, role, location scope and business status) and verified by an automated matrix test that attempts about thirty management operations against another business's resources. Row-level security was evaluated and **not** adopted: the server uses a shared connection pool without a per-request database session, so adding it safely would mean refactoring every query. The matrix test is the guard; revisit RLS if the data layer is moved to per-request transactions.

## Migrations

`0004_org_defaults.sql` and `0005_venue_qr.sql` are additive (new nullable columns and two new tables). Back up PostgreSQL before deploying, as with any schema change.

## Café mode (quick start and game presets)

- **One-tap start.** On a venue page, tapping a no-props game starts it immediately at Medium level with Player 1 and Player 2. There is no setup screen. Each no-props card has a small **Options** button that opens the normal setup (names, level, family mix, timers) for guests who want it. Paper games (Speed Drawing, Scattergories and so on) keep their setup screens.
- **Café picks.** `src/business/cafePicks.ts` holds the default list in this order: Table Vote, Most Likely To, Would You Rather, 5-Second Challenge, Hot Takes, Don't Say Yes or No, Two Truths and a Lie, Categories Countdown. Table Topics, Rapid Fire, Opposite Answers, Word Association and What Would You Do stay enabled but sit under **More games**. Take a Side is merged into Hot Takes (its "Defend it" stage) and is hidden from café mode and the default library view; its id stays registered so saved sessions still open.
- **Guest page sections.** The venue page shows three sections: *Everyone on their phones* (Table Vote), *Pass the phone* and *Grab a pen*, at most eight games, then a **More games** button.
- **Paper and pencils.** The venue setting **We provide paper and pencils** (default off) adds Speed Drawing and The Impossible Drawing to *Grab a pen*; turning it off removes them. It is stored as `paper` in the brand JSON.
- **Which venues change.** Migration `0006_cafe_default_games.sql` moves only locations still on one of the four old default lists to the new list. Customised lists are untouched, and only new venues get the new default.
- **Level labels.** In café mode the setup screens say **Warm-up / Social / Deeper** (تسخين / سوالف / أعمق). The stored keys remain Easy / Medium / Hard.
- **Café-only content.** `src/content/cafeContent.ts` and `src/arabic/cafeContent.ts` hold the Friends Would You Rather pool (162 pairs, used at Social level and by Table Vote), obvious-answer Opposite Answers (150+ per level), short trap questions for Don't Say Yes or No (100+ per level, with no stem reused within the last ten prompts) and Two Truths topic labels at Deeper level. They are appended after the original prompts, so saved sessions keep working. Counts are in `docs/CONTENT-LIBRARIES.md`.
- **Big timer.** For the 5-Second Challenge and Categories Countdown, café mode shows a full-screen countdown and a full-level buzzer (still off if the guest turned sound off). It can be hidden, and the pulsing in the last five seconds stops under reduced motion.
- **Presets.** In the location's game list, **Café picks**, **All no-props games** and **Everything (needs paper and pens)** are one-click presets. They are disabled while the location follows organisation defaults.
- Existing locations keep the game list they already have.

## Friends tier and Table Vote

- **Most Likely To** and **Hot Takes** are two social no-props games (English and Najdi Arabic, clean and culturally neutral) written for groups of friends. Levels read as warm-up, social and deeper. Content: `src/content/friendsContent.ts`, `src/arabic/friendsContent.ts`. Both are in Café picks. Arabic wording needs native review.
- **Table Vote** is a venue-only game where every guest plays on their own phone. One guest hosts a table and shows a lobby with a four-digit code and a QR code; others scan it (it opens the venue page with the code filled in) or type the code, then join with a name. Modes: **Would You Rather**, **Most Likely To**, **Hot Takes** (agree or disagree, no points), **Guess the Majority** (vote and predict the majority; one point per correct prediction) and **Menu Vote** (the host picks two items from the venue menu; the majority scores). The reveal is a three-second count-in, then names one by one (instant under reduced motion). Prompts are accepted only from the shipped libraries or the venue's own menu. All phones poll at the single `ROOM_POLL_MS` constant (1.5 s) in `src/business/roomConfig.ts`.
- It is available only on venue pages and only if the location's game list includes it (it is in Café picks). It is hidden from the public site.
- Rooms live **in server memory only** (`server/railway/business/rooms.ts`): no names or votes are written to the database, rooms end after 3 hours (45 minutes idle), hold up to 12 players, and a venue can have at most 10 open. Only prompts from the shipped libraries are accepted, so nobody can push free text to other phones. Names are limited to 20 characters. Phones poll every 1.5 seconds.
- Because rooms are in memory, a deploy or restart ends open tables, and the app must run as a single instance (Railway's default). Running several instances would need rooms moved to Postgres or Redis.
- Not built: a venue-wide table-versus-table leaderboard and a trivia mode with correct answers.

## Pilot measurement

- Per venue and per game the service records starts, rounds played and games left before the end of round one, with no names, scores or other personal data. The browser reports `POST /api/venue/:slug/runs/:id/rounds` with a round count (it never goes down), and completing a game counts at least one round (`venue_game_runs.rounds`, migration `0007_run_rounds.sql`).
- A game counts as **left early** when it started more than 15 minutes ago (`ABANDON_AFTER_MINUTES` in `server/railway/business/router.ts`), has no rounds recorded and was never completed. Games still in progress are not counted.
- These appear in the chain report (`src/business/ChainReport.tsx`, with CSV), the venue usage table (`LocationPanel`) and both report endpoints. They are aggregate counts, not people, and are not proof of spend or dwell time. Older runs have 0 rounds, so figures before this release will show as left early only if they were never completed.
