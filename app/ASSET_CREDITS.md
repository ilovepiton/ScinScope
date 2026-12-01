# Reference Refinement Assets

## Answer-Specific Quiz Illustrations

`quiz-art.js` contains original code-native flat SVG, extending the existing
palette and illustration system. It covers the actual meaning of each answer:
frequency calendars, localized skin observations, outdoor time/duration,
product containers, notes/photos, and habit goals. Illustrations are decorative
explanations of self-reported choices, not diagnoses or real analysis results.
No generated bitmap images, third-party characters or emoji were added.

The follow-up replaces the rejected schematic face diagrams with variants of
the existing Home character. Hair, eyes, torso and palette are shared; quiz-only
gestures and expressions are original SVG additions. Sun, gallery, products,
leaf and trophy artwork is reused directly from the established Home family.

## Current: Flat SVG Characters And Tasks

The active artwork is code-native SVG in `flat-art.js` and `flat-bottle.svg`.
It was drawn around solid colors, readable silhouettes, oversized expressive
eyes and compact poses after inspecting official Duolingo character and shape
language references. These are original characters, not copied Duolingo assets:

- https://blog.duolingo.com/building-character/
- https://blog.duolingo.com/shape-language-duolingos-art-style/

There are no generated bitmap images, gradients, photographic textures or
glossy shading in the active illustration set. Twelve avatar variants belong
to explicitly fictional preview opponents. Real uploaded profile/journal photos
remain unchanged. Earlier generated artwork below is retained but inactive.

## Earlier November 30 Generated Characters (Rejected, Inactive)

`art-20261130/` contains eleven original illustrations generated separately
with the built-in image-generation tool: Skin Type, Main Concern, Breakouts,
Skin Feel, Pores, Skin Tone, Sun Exposure, Products, Sensitivities, Goal, and a
decorative three-person podium. These are fictional designs, not real users
or medical analysis. No Duolingo artwork or characters were copied.

Prompts request polished non-realistic 2D game illustration, expressive organic
shapes, cel shading, isolated transparent backgrounds and no text/UI/rings.
The podium received a follow-up transparent-cutout edit. The full prompt set
is recorded in `art-20261130/PROMPTS.md`; the manifest records source filenames,
dimensions and encoded sizes. The existing vector progress rings and crowns
remain separate UI elements. Final WebP files are 512px square, with a 960px
wide podium, generated via `scripts/build-character-art.mjs`. Originals remain
in the local Codex generated-images directory, not only temporary storage.

## November 11: Earlier Vector Follow-Up

That iteration used code-native SVG artwork in `vector-art.js`,
redrawn around the user's reference subjects, silhouettes and colors. Navigation
and controls extend the existing local SVG icon family. These contain no
embedded screenshot pixels, third-party emoji, or generated image atlas.
Rings, level crowns, locks and the decorative podium scale to Retina displays.
Photo option illustrations reuse the existing higher-resolution generated
`analysis-photos.png`, documented below. The introduction keeps its previously
generated high-resolution dispenser. No new bitmap generation in this pass.

## Earlier Literal User Reference Assets (Inactive)

The earlier interface used `reference/*.png`, deterministically extracted from
the two latest user-provided references. Mobile uses the ten-phone image.
Desktop uses only the computer region of the computer/phone image. These assets
were copied at the user's explicit request to reproduce the original elements,
not generated or redesigned. Crop coordinates, geometric clipping and outside
background removal are recorded by `scripts/extract-reference-assets.mjs` and
`reference/manifest.json`. No full screenshot or actual person's avatar is
included. The desktop podium contains only the reference's decorative cartoon
figures and is never used as real leaderboard data.

Roboto is from the official Google Fonts repository:
https://github.com/google/fonts/tree/main/ofl/roboto
The accompanying SIL Open Font License is retained as `ROBOTO-OFL.txt`.

The only new generated bitmap is `welcome-pump-v4.png`: premium white glossy
soap dispenser, cobalt-blue pump, silver collar and clear SkinScope label,
front-facing on transparent alpha. Prompt explicitly excluded rooms, interiors,
pedestals, extra objects, water, smoke and splash. Head and collar are separated
with CSS; the cream ribbon and foam response are animated UI elements. The
original generation is retained in the Codex generated-images directory.

The earlier asset notes below describe retained, inactive iterations.

The UI follows the user's ten-phone SkinScope mockup. The sixteen illustrated
tiles are custom raster artwork, not Unicode emoji or a system emoji font.

## Closer Mockup Pass

- `mockup-icons.png` replaces the chunky 3D atlas with the reference's soft 2D
  shading, pink face and hair, flat yellow crown, orange flame, outlined phone,
  blue camera and purple gallery. Prompt used the original ten-phone mockup as
  the style source and requested fixed 4 by 4 cells, no text, no progress rings,
  no clay rendering. Disc clipping and glyph compositing are CSS-only; the
  generated source is preserved. The earlier atlas remains for history.
  Runtime header metrics use the existing clean SVG flame/crown/phone; camera,
  gallery and anonymous avatar retain the earlier transparent artwork. Crown
  level badges use a white-outlined gold vector shape and real level text.
- `analysis-photos.png` is a generated 2:1 photographic atlas. Left is a
  pink-peach skin macro with fine pores/furrows, no identifiable face or lesion;
  right is the reference's short white/red tube beside a taller blue tube on
  an ice-blue background. No real product claims or invented user results.

Source generations are retained in the Codex generated-images directory. A
background-removal candidate with visible artifacts was rejected, not shipped.

## Generated Images

Generated with the built-in image tool and stored in the project:

- `reference-icons.png`: square 4 x 4 transparent atlas. Reference style is the
  soft sculpted skincare art in the user's screenshot. Ordered face, pore patch,
  follicle, drop, nose, tone spheres, sun, products, shield, target, crown,
  flame, phone, camera, gallery and profile. Equal cells, no labels, no UI.
- `soap-bottle.png`: realistic white satin-plastic SkinScope soap bottle,
  straight-on product photograph on transparent alpha, separate visible pump
  head, stem and collar, nozzle pointing right. CSS masks the head and body from
  the same aligned image so only the pump head moves during the press.

## Recorded Sound

`soap-pump.mp3` is **Soap dispenser** by **txirimiri**, published April 23, 2013.

- Original: https://freesound.org/people/txirimiri/sounds/185784/
- File: https://cdn.freesound.org/previews/185/185784_3061860-hq.mp3
- License: Creative Commons Zero (CC0),
  https://creativecommons.org/publicdomain/zero/1.0/

This is a real recorded dispenser, not synthesized noise. It is played quietly
only after a deliberate tap. The speaker icon mutes it and remembers the choice.
Skip never plays audio. The earlier Mixkit candidate is not shipped because its
license restricts redistributing the original audio with source files.

The cream is an opaque, rounded animated ribbon and settling dollop. No mist,
steam or spray particles are emitted. Reduced-motion users skip these effects.
