# SkinScope 2.0: Daily Companion

The default app is `index.html`, plain HTML/CSS/ES modules, published with the
existing GitHub Pages workflow. The Node/SQLite service remains our own backend;
no Supabase dependency or fabricated authenticated session has been added.

## Product And Layout

Five routes remain: Home, Photo, Progress, Leaderboard and Profile. Desktop uses
a 224px navigation rail. Only the actual Home route on screens at least 1280px
wide displays contextual content. Tests, photos, social, settings and all other
subpages are centered, without a repeated right sidebar.

- Home: local-time greeting, daily photo action/completion, seven private Skin
  Stories, and the ten original guided tests. The last two tests retain their
  existing unlocking rules.
- Photo: My Skin / Skincare Product, Camera or Gallery, observations, honest
  result/review and explicit Save. No camera permission on entry or reminder.
- Progress: Overview / Tests / Photos. Photos have Calendar / Timeline / Gallery,
  All / Skin / Products filters, month navigation, owner-only detail, download
  and confirmed deletion. Comparison always requires two distinct skin photos.
- Leaderboard: real opt-in server data only, Week / Month / All Time filters,
  compact rows with top-three accents. No fictional users or podium blocks.
  A device profile has no invented public rank.
- Profile: compact identity, Streak / Rank / Photos, edit, statistics, photos,
  Friends & Groups, Achievements, Settings.
- Settings: account connection, reminder time/toggles, privacy, export, photo
  management, confirmed account/device-data deletion, theme and reduced motion.

The active design layer is `companion.css`, after the retained earlier CSS.
Nunito Sans is self-hosted with its OFL license. Flat vector art is in
`flat-art.js`; real journal photos and chosen avatars are never restyled.
Historical raster/reference assets remain inactive, not rendered UI.

## Daily Check-ins

`daily.js` uses local calendar dates, not UTC date slices or 24-hour arithmetic.
New saved photos record their local day. Older actual skin photos are recognized
without rewriting their images. Product photos and educational tests do not
count toward the daily photo streak. Multiple skin photos count once per day.

A successful IndexedDB transaction is required before the controller records a
new daily check-in. Home, stories, calendar, count and streak update together.
Records retain a completed day even if its image is subsequently deleted. When a
synced record has no image on the current device, the UI shows completion without
inventing a thumbnail. Photos are not cross-device uploads.

`daily-controller.js` manages a once-per-local-day invitation. On first app entry,
it waits until the intro/other dialogs close and never interrupts a live camera
or test. Take Photo opens the photo flow; only Camera requests permission.
Not Now dismisses the day. Remind in 5 Minutes persists a deadline. Returning
after closing the tab checks an overdue reminder. A running app checks the
preferred reminder time on subsequent days. Completion cancels a pending reminder.

Browser notifications are opt-in and permission is requested only after an
explicit settings action. They are supported only while a tab is alive and the
browser permits them. There is no push server/service-worker delivery, so no
promise of closed-tab background alerts. In-app reminders still work.

Stats show actual current/longest photo streak, tests, daily check-ins, photos
and participation points (10 per test, 5 per daily skin check-in). No hydration,
skin-age, health, compatibility or improvement score is fabricated.

## Storage, Sync And Privacy

Existing keys are preserved:
- localStorage `skinscope.journey.<owner>`, historical device owner `guest`;
- IndexedDB `skinscope-private-journal`, owner-indexed `photos` store;
- verified server sessions remain separate from the persistent device profile.

`journal-state.js` merges remote metadata without discarding unsynced local
answers/check-ins, intro state, avatar or device appearance preferences.
There is no automatic transfer of guest photos into a cloud account.
The same browser profile is not an encrypted vault. Export your journal before
clearing browser storage or changing devices. Export includes actual photos.

The authenticated backend derives every journal owner from the verified session.
The additive migration adds `checkins` and `preferences` columns without dropping
any existing table or data. Check-in sync contains day/date/photo identifier
metadata, NEVER the image. Metadata is client-reported; it is not proof of a
server-verified photo capture or a medical result.

Server privacy rules:
- Strangers can search minimal names/avatars. Bio is friend-only by default;
  public bio requires an explicit visibility choice.
- Accepted friends see stats/activity only after explicit opt-in.
- Friends list sharing is off by default and restricted to accepted friends.
  Returned identities do not expose emails, private bios, photos or answers.
- Photos, detailed answers, preferences and groups never appear in public or
  friend profile responses.
- Group invite codes are readable by members only. Membership does not confer
  friendship or access to private profile data.
- Friend removal revokes access immediately.
- Nearby/precise-location discovery is not offered.

Routes under `/api/journey`:
`GET/PUT /journal`, `GET /social`, `GET /leaderboard?period=week|month|all`,
`GET /search?q=...`, `GET /people/:id`, `POST/DELETE /friends`,
`POST /friends/respond`, `POST /groups`, `GET /groups/:id`,
`POST /groups/join`, `POST /groups/leave`.

`DELETE /api/account` requires a verified session, current password and literal
DELETE confirmation. Its database transaction removes only that account's data
and transfers ownership of a shared group to a remaining member. The UI also
removes this account's local photos only after server deletion succeeds. Local
device deletion likewise requires typed confirmation. No real account or photo
was deleted during implementation/testing. Administrative backups and exported
copies are not managed by the app's account-deletion endpoint.

## Honest Integration Limits

The public GitHub Pages frontend works with a private device profile.
**A public reachable HTTPS Node service and configured SMTP are still required**
for real email/account operations, remote friends/groups/rankings and metadata
sync. The default local API address is NOT a public deployment. GitHub Pages
cannot run Node/SQLite. These backend changes are implemented and covered by
isolated tests; they are not a claim that a public backend has been provisioned.
A network outage no longer erases a stored authentication token.

AI skin/product analysis is not connected. Result screens say so and preserve
the actual photo/manual note, rather than inventing skin scores or diagnoses.
Payments remain the earlier demonstration, not a new working checkout.
No location, health rating or automatic public sharing is added.

The original legacy account/scan/product/plan pages and integration handlers
remain available; they are not the new daily companion UI.

## Camera And Welcome

The existing `camera.js` still owns getUserMedia acquisition, muted inline
preview, capture, switching, errors, retries and picker fallback. Streams stop
on cancellation, capture, route exit, hiding and late permission responses.
Saved images are not cosmetically filtered; comparisons use actual dates.

The existing opt-in, gesture-triggered recorded pump sound, bottle introduction,
Skip/Replay and mute remain. Intro state is preserved, not reset by this release.
Reduced-motion users bypass the physical intro animation.

## Verification

Run:
```sh
node --test tests/*.test.mjs app/daily.test.mjs
TZ=America/Los_Angeles node --test app/daily.test.mjs
TZ=Pacific/Kiritimati node --test app/daily.test.mjs
```

Tests use in-memory SQLite or pure state/synthetic camera fixtures, never the
real database/outbox. They cover daily dates/streaks/reminders, migration/merge,
privacy/ownership/revocation, group access, account cleanup, authentication
outages, rendering, course locks, camera and welcome lifecycle.

Browser QA checks 360/390/430 mobile routes plus wide desktop, actual synthetic
photo save/completion, no horizontal overflow/broken images, Home-only contextual
sidebar, calendar/filter views, settings and camera cancellation/error controls.
