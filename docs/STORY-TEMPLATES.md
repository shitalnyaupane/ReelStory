# Cinematic story templates and layered export

ReelStory renders one `StoryDocument` into the editor preview and every export. The document keeps the TMDB backdrop and poster as separate elements; nothing is flattened into a background image.

## Templates

The four cinematic compositions live in `packages/templates/src/cinematic-templates.ts` and are selectable from the editor and the template gallery.

| Layout ID       | Template    | Composition                                                                        |
| --------------- | ----------- | ---------------------------------------------------------------------------------- |
| `poster`        | Poster      | Full-bleed backdrop, contained poster, title, meta, stars, reviewer.               |
| `side-review`   | Side Review | Paper card, poster on the right, vertical reading order on the left, serif review. |
| `half-and-half` | Half & Half | Backdrop with poster on top, cream review panel underneath.                        |
| `review-card`   | Review Card | Full-bleed backdrop, peeking poster, floating paper card with the review.          |

The legacy layouts (`spotlight`, `cinematic`, `review`, `minimal`) and palettes (`noir`, `film-stock`, `midnight`, `poster-glow`) remain available and unchanged.

`templateId` still means palette. New documents store their composition in `layoutId`. Saved documents without `layoutId` keep the legacy behavior.

## Artwork rules

- Backdrops are full-bleed and painted with `preserveAspectRatio="xMidYMid slice"` plus a bottom gradient scrim.
- Posters use `preserveAspectRatio="xMidYMid meet"` (`fit: "contain"`) so artwork is never stretched.
- Preview builds resolve TMDB artwork at `w1280` for backdrops and `w780` for posters.
- Export swaps TMDB artwork to the original size through `metadata.posterPath` and `metadata.backdropPath`.
- Missing backdrops fall back to the palette surface or gradient. Missing posters fall back to a typographic placeholder with title, year, and director.

## Safe zones

`packages/ui-tokens/src/safe-zones.ts` is the single source for the 1080 × 1920 canvas and the approved safe area:

- top: 269px
- bottom: 340px
- left / right: 65px

New cinematic documents store these values. The legacy templates keep their existing positions, including the diary eyebrow at `y = 180`, so existing golden exports stay pixel-stable.

## Render modes

`renderStoryDocumentToSvg(document, options)` supports three modes:

- `complete` — every element.
- `background` — every element except posters. Positioning and text stay intact.
- `poster-only` — posters only, with a transparent background and no grain or poster shadow.

It also accepts an explicit `crop`, `transparentBackground`, and exported `fontFaceCss`.

## Export modes

`packages/export/src/story-export.ts` creates a platform-neutral plan:

| Mode             | Output                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `complete`       | 1080 × 1920 opaque complete story PNG.                                                                                                          |
| `background`     | 1080 × 1920 opaque PNG without the poster layer.                                                                                                |
| `poster-sticker` | Transparent poster PNG. Default is cropped to the poster bounds plus 5% padding; `full-canvas` keeps original story coordinates at 1080 × 1920. |

Poster stickers have genuine alpha. The cropped variant can be smaller than 1080 pixels wide; that is expected because Instagram scales the imported sticker.

## Prepare for Instagram

The editor exposes three downloads:

- Download Complete Story
- Download Background
- Download Poster Sticker

The poster sticker button is disabled when a film has no poster image. Sticker format defaults to cropped, with a full-canvas option.

Instagram cannot import a positioned sticker through the web. The exported poster is a transparent PNG that the user adds with the sticker tool, then moves, scales, and rotates manually. There is no Instagram composer integration or share intent in this build.

## CORS and fonts

Export fetches artwork with `mode: "cors"` and a timeout, converts each image to a data URI, then rasterizes the SVG. Original-size requests fall back to `w1280` artwork when the original is unavailable. Failed images clear the layer so the built-in fallback renders, and the export panel shows a visible warning instead of silently shipping a degraded file.

Exported SVG embeds a Latin subset of Cormorant Garamond, Inter, and JetBrains Mono as base64 WOFF2 `@font-face` rules. The font data is imported dynamically only when an export runs, so the main editor bundle stays small. The OFL notice is in `packages/renderer/font-assets`.

## Known limitations

- Legacy templates keep their old safe-zone positions, including the `y = 180` eyebrow.
- Font embedding changes text rasterization compared with the pre-change export. Golden baselines are captured from the post-font pipeline with the legacy builder before layout changes.
- Instagram rendering is unverified inside the Instagram app. Alpha and dimensions are verified through PNG inspection in Chromium.
- Native Instagram sharing, Android intents, iOS URL schemes, pasteboard handoff, and media-library fallbacks are deferred to Milestone 5.
- `pnpm lint` remains unavailable because the repository has no ESLint configuration.
