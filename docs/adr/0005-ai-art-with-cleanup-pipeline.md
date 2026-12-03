# 0005. Make the art with an image AI, finished by a fixed cleanup pipeline

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

The game needs about 650 images. They'll be generated with an image AI, possibly a different tool or agent from the one writing code. AI "pixel art" isn't real pixel art: edges are soft, the pixel grid drifts, colours are uncontrolled, and frames of one animation don't match.

## Decision

Every AI image goes through the same pipeline before it ships ([ART_BIBLE.md](../ART_BIBLE.md#pipeline)):

1. A reference sheet first, attached to every later generation of that asset.
2. Generate large on a flat magenta background.
3. Generate animations as one horizontal strip, not frame by frame.
4. Key out magenta, downscale with nearest-neighbour, quantise to the palette with no dithering.
5. Hand cleanup, a seam test for textures, then `npm run check:assets`.

Text, fonts, the logo, crosshairs, editor icons and the smallest FX are drawn by hand. Character variants are recolours, not new generations.

## Consequences

- 588 of 649 images come from the AI, in 308 generation jobs plus 16 reference sheets.
- Raw outputs are kept in `art-source/` so any asset can be reprocessed.
- Hand cleanup is real work, especially for animation. Expect to throw away 1 to 2 generations for every keeper.
- Prompts never name real games, to avoid copying existing art.

## Alternatives considered

- **All hand-drawn:** best quality, far too slow for one person.
- **Ship AI output as-is:** fastest, and it would look inconsistent and blurry.
