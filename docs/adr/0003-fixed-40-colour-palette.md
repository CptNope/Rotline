# 0003. Use one fixed 40-colour palette for all art

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

The game needs about 600 images from an image AI, made over many separate sessions. Every generation comes back with hundreds of slightly different colours, and the drift is what makes AI art look like a pile of unrelated pictures.

## Decision

Lock every shipped pixel to one 40-colour palette in 8 ramps (neutral, rust and earth, concrete and khaki, rot green, blood, flesh and bone, night and cold, fullbright). It's defined in `tools/palette.mjs` and exported to `assets/palette/`. The 5 fullbright colours are never darkened by the engine and are kept for light sources, acid and zombie eyes.

## Consequences

- Assets made months apart still look like one game.
- The engine can use the fullbright ramp for emissive pixels without a separate mask.
- Quantising to the palette is a required pipeline step, and `npm run check:assets` rejects any off-palette pixel.
- Readability rules come with it: walls stay in rust, grey and khaki, so green zombies stand out.

## Alternatives considered

- **No palette, colour-grade in the engine:** cheaper per asset, but the drift between generations stays visible.
- **A public palette (for example from Lospec):** fine, but none had the rot-green and blood ramps this setting needs.
