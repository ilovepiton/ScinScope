# Current Revision: Original Journey + Skin Stories

Quiz illustrations are now answer-specific. `quiz-art.js` explicitly maps each
of the 30 questions and 120 answer positions to semantic flat SVG artwork.
Calendars illustrate frequency, highlighted faces illustrate location/feel,
clocks and outdoor scenes illustrate sun exposure, and distinct containers
illustrate skincare products. Question headers also match the question topic.
The original Home art, quiz labels/order, choice indexes and saved answers are
unchanged. Run `node --test tests/quiz-art.test.mjs` for complete map coverage,
distinctness within each question, and rendering/semantic regression checks.

Quiz faces reuse the actual Home character through `characterDrawing` in
`flat-art.js`, including its hair, eyes and palette. Different expressions,
gestures and relevant skin observations distinguish the answers. Objects reuse
the Home illustration family and strong colors, not the rejected plain face
diagrams. Home icons and profile avatars are protected by byte-for-byte artwork
hash tests. This changes neither question wording nor saved answer indexes.

The December 1 companion redesign was rolled back at the user's request.
The interface, typography, navigation, original pages, photo flow, illustrated
course grid, side panels and clearly labeled preview league match commit
`2de33b5`. Only Skin Stories and the daily-photo idea remain from the redesign.

`skin-stories.js` and `skin-stories.css` add a playful, horizontally scrollable
seven-day private photo strip above the existing Home courses. Today opens the
original Camera/Gallery flow. Actual saved skin photos have thumbnails and gold
completion rings; product photos do not count as daily check-ins. Days without
photos are neutral, not fabricated. Previous photos, answers and settings are
preserved. Existing profile/intro storage keys and photo ownership stay intact.

Daily reminders, persisted five-minute snooze and local-date streak logic remain
in `daily.js` / `daily-controller.js`. The reminder matches the original visual
style and never opens a camera automatically. The flame now counts daily skin
photos, not educational tests. Full photo history stays in the original Photos
view; the redesigned calendar, new settings, greeting and daily hero are gone.

Non-visual security fixes, additive server columns, outage-safe authentication
and non-destructive journal merge were deliberately preserved. No databases,
accounts or photos were rolled back or deleted. Cloud/SMTP/AI still require
real configured integrations; the public frontend remains device-local.
`companion.css` and `companion-views.js` are no longer part of the application.

The original interface documentation follows; references to a test-based streak
are superseded by the daily-photo behavior above.

---

# SkinScope Journey Redesign

This is the new default application at `/ScinScope/index.html`, implemented in
plain HTML, CSS and ES modules. The previous Home is preserved at
`pages/legacy-home.html`; existing account, scan and plan handlers are retained.
No authentication checks have been disabled on the server. Entering the journey
immediately opens a persistent device profile, not a fabricated server session.

## Interface

- Five routes: Home, Photo, Progress, Leaderboard and Profile.
- Fixed five-item mobile navigation with an explicit Leaderboard tab, safe-area
  spacing, five-route desktop sidebar and
  contextual right column. All navigation entries have real destinations.
- Three header metrics only: real check-in streak, device rank (or opt-in cloud
  rank when connected), and locally saved photo count. No fabricated users,
  health scores or completions.
- Device profiles have a stable local ID, editable name/avatar/bio and their
  own leaderboard row using actual check-in points. The preview league is
  populated with twelve clearly labeled fictional opponents, never live users.
  There is no mandatory login prompt in Profile, Friends or Leaderboard.
  Optional cloud-account connection remains under Settings. Server sessions,
  verified email, remote friends and API access are never simulated.
- Ten illustrated, three-question self-reported check-ins. Choices, completion
  dates and progress are saved. Answers can be reviewed and check-ins retaken.
- Camera/file selection, drag-and-drop, type selection, preview, replace,
  remove, private journal save, notes, download, comparison and deletion.
- Progress Overview / Tests / Photos tabs and profile subviews for edit,
  statistics, photos, friends, groups and settings.
- Keyboard focus states, labels, skip link, reduced motion, press feedback,
  bottle welcome animation, white transition, Skip and Replay welcome. Only
  the pump head moves; opaque cream follows the press. Recorded pump audio is
  gesture-triggered, optional, and never plays on page load or Skip.

## Storage And Privacy

`store.js` keeps device and authenticated journals under different owner keys.
`device-profile.js` preserves the historical `guest` owner/storage key, adds a
stable `profile.localId`, and renames the default Guest to Skin Explorer without
resetting existing names, avatars, tests, activity, photos or intro state.
Photo blobs are resized locally and stored in IndexedDB, indexed by owner.
Photos are not sent to the social API and are never included in shared profiles.
Browser storage is not an encrypted vault; someone with access to the same
browser profile can inspect it. Export is available in Profile / Settings.
There is no automatic transfer of guest photos into a signed-in account.

The own Node/SQLite backend adds `journey_journals`, `journey_friends`,
`journey_groups` and `journey_members`. It requires a verified existing session.
Private journal routes always derive the owner from the session, not a supplied
user ID. Strangers see name, avatar and bio only. Accepted friends see stats or
test names/dates only when the owner explicitly opts in. Answers never appear
in friend/public responses. Group membership does not imply friendship.
Removing a friend revokes friend-only access. Only members can read a group
and its invite code. Leaderboard inclusion is opt-in, based on valid completed
check-ins (10 points each), not appearance. Completion times are server-assigned.

Routes under `/api/journey`:

| Path | Methods | Purpose |
| --- | --- | --- |
| `/journal` | GET, PUT | Own profile, answers, check-in activity |
| `/social` | GET | Friends, incoming requests, groups, rank |
| `/leaderboard?period=week,month,all` | GET | Opt-in participation ranking |
| `/search?q=...` | GET | Public names/avatars, no emails |
| `/people/:id` | GET | Privacy-filtered public/friend profile |
| `/friends` | POST, DELETE | Request friendship / remove |
| `/friends/respond` | POST | Recipient-only accept/reject |
| `/groups` | POST | Create group and invite code |
| `/groups/:id` | GET | Members-only group detail |
| `/groups/join` | POST | Join with a code |
| `/groups/leave` | POST | Leave a group |

## Deliberate Limits

- AI skin/product analysis is **not connected**. Photos can be saved, but no
  scores, skin ages or health conclusions are invented. Skin Score is an honest
  empty state until actual analyses exist.
- Nearby discovery is explicitly unavailable and never asks for location.
- Existing registration requires a reachable own backend and configured SMTP
  for actual emails. This redesign does not claim to fix missing public hosting
  or SMTP. GitHub Pages cannot execute the Node/SQLite server.
- The device profile works without the backend. Friends/groups, public
  ranking and signed-in journal sync need the updated server. Existing payments
  remain demonstrational; no real checkout is added.
- Photos are device-local, not cross-device cloud uploads. Device profiles
  never publish a profile or participate in public rankings. `leaderboard-preview.js`
  combines the actual owner with twelve deterministic demo fixtures for Week,
  Month and All Time. Demo player dialogs explicitly identify fictional players;
  they do not call server profile or friend endpoints. Signed-in public rankings
  still use server data only, without adding demo opponents.

## Checks

Run `node --test tests/journey-server.test.mjs` for isolated in-memory privacy,
ownership, request direction, ranking and group access tests. These tests never
touch the real database or email outbox. Run `node --test tests/welcome.test.mjs`
for intro timing, mute, reduced-motion and audio-failure checks.
Use a static server from the parent
directory so existing absolute `/ScinScope/` legacy links continue working.

## Visual Assets

The November 11 pass uses the first supplied image for mobile, and ONLY the
computer portion of the second supplied image for desktop. The screenshots
are not rendered as a fake app: the text, inputs, buttons and navigation are
real HTML controls. The latest November 30 correction replaces the rejected
glossy generated illustrations with editable flat SVG in `flat-art.js`.
Characters, all ten task icons, avatars, podium and welcome bottle use solid
colors without gradients, raster textures, glossy lighting or drop shadows.
The layout, subjects, palette and mobile crown levels are retained.

`interface.css` is now the active UI refinement stylesheet. Desktop has a
190px sidebar, four course columns, a white metrics capsule and four right
panels: Your Progress, Daily Goal, Leaderboard and Your Stats. On narrow tablets
the side panels hide and the grid adapts. Mobile has the first image's two
course columns. The follow-up adds a fifth bottom item for direct Leaderboard
access, without replacing Progress. The header crown also opens Leaderboard;
the desktop sidebar has the same five routes.

`reference-art.js` exposes the existing local SVG icon family and flat SVG art.
Twelve original avatar palettes, hair silhouettes and expressions share the
same visual language. Real chosen profile photos are preserved. The podium is
decorative, not actual ranking data. Photo option tiles also use flat task SVGs;
the user's own journal photos are not restyled or replaced.
No reference photos of actual people or complete screenshots are published.

`scripts/extract-reference-assets.mjs` records deterministic crop coordinates
and outputs `reference/manifest.json`. Rebuilding requires Sharp and the two
original reference PNGs, passed as arguments; `SHARP_PATH` can select an existing
Sharp installation. This records the prior crop iteration, retained but inactive.
The rejected `art-20261130/` raster assets, generation prompts and helper are
retained for history but are no longer imported by the app.

`Roboto.ttf` is self-hosted with `ROBOTO-OFL.txt`. The app does not fetch fonts
or UI images from external servers at runtime.

`welcome.css` and `flat-bottle.svg` provide the flat white/cobalt bottle intro.
The vector dispenser uses aligned head/body masks. A real tap
depresses the head, releases an opaque cream/foam ribbon and triggers a white
wipe. The primary button and bottle both enter; Skip also interrupts an active
animation and cancels its timers. Mute persists; there is no autoplay audio.
The upgraded intro is shown once with `welcomeVersion=4`, without clearing
any journal/profile data. Reduced-motion users bypass the physical animation.

Sensitivities and Goal unlock after the first eight check-ins; already completed
tests are never relocked. Daily Goal counts real test activity on the user's
local day. Empty health metrics stay empty, not copied from the mockup. See
`tests/course-state.test.mjs` and `tests/reference-art.test.mjs` for focused tests.

The original login remains reachable; device profiles never create a server session.
`soap-pump.mp3` remains the CC0 recorded dispenser. Source details and generation
provenance are in `ASSET_CREDITS.md`.

## Live Camera

Camera opens a native modal with a muted, inline `getUserMedia` video preview,
capture, front/rear switching when multiple cameras are available, Cancel,
retry and a device-picker fallback. No audio permission is requested. Browser
and operating-system camera permission are required; the published HTTPS site
supports this, while some embedded browsers do not expose permission prompts.
Starting is never represented as a ready preview until playback succeeds.

`camera.js` owns stream acquisition, cancellation generations, constraint
fallback and JPEG capture. Late permission responses after Cancel are stopped.
Streams stop on capture, Close/Escape/backdrop, navigation out of Photo, page
hide and document hiding. The selfie preview is mirrored; the saved frame is
not flipped or cosmetically filtered. Frames enter the existing private draft
and journal flow, not a remote upload or invented analysis.

Run `node --test tests/camera.test.mjs tests/reference-art.test.mjs` for camera
lifecycle/capture errors and scalable artwork checks. `tests/camera-browser.html`
is a manual browser smoke test using synthetic canvas video only, never the
hardware camera. Serve the repository with a normal static server to use it.

The November 30 focused suite is `node --test tests/device-profile.test.mjs
tests/leaderboard-preview.test.mjs tests/reference-art.test.mjs tests/camera.test.mjs
tests/course-state.test.mjs tests/welcome.test.mjs`. It covers identity stability,
non-destructive migration, real owner points, deterministic demo separation,
flat vector assets and the existing camera/intro contracts.
