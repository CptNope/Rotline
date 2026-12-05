# 0017. Cut a 4× high-res art set from the raw AI generations

- **Status:** Accepted (art set built; the engine setting to use it comes next)
- **Date:** 2026-12-05
- **Builds on:** [ADR 0003](0003-fixed-40-colour-palette.md), [ADR 0005](0005-ai-art-with-cleanup-pipeline.md), [ADR 0016](0016-render-scale-for-the-3d-view.md)

## Context

[ADR 0016](0016-render-scale-for-the-3d-view.md) let the 3D view render at up to 4×, but the art is still 64 × 64 textures and sprites of similar size, so close up there is no more detail to show. The detail exists: every frame started as an AI generation of about 1254 px, kept in `art-source/`. The shipped frames shrank those about 20× with nearest-neighbour, which also keeps random pixels and turns busy sprites (zombies especially) into noise.

The raws have roughly 4× the detail of the shipped frames: the AI's own "pixels" are about a quarter the size of a shipped pixel. Beyond 4× there is nothing more to gain.

## Decision

- **A second art set at 4× the pixel density**, in `assets-hd/` with the same paths as `assets/`. Each frame's canvas is exactly 4× its shipped canvas and lines up with it block for block, so sizes, anchors and hitboxes don't change.
- **Still palette-locked.** Every pixel is one of the 40 colours. It keeps the art direction, keeps glow detection working as it is, and keeps files small (the whole set is 5.3 MB, about the size of the 1× set).
- **Cut from the same box of the same raw** as the shipped frame. Raws don't record where frames were cut, so `npm run match:hd` finds each box: it splits a raw into figures (along empty magenta columns and rows, and into equal cells for strips and grids), averages each candidate down to the frame's size, compares it with the shipped pixels, and nudges the best box until it fits. The result is `art-source/hd-map.json`, which can be edited by hand (`locked`, `hd: false`).
- **`npm run build:hd` builds the set from the map:** averaging rather than nearest-neighbour, glow allowed only where the shipped frame glows (and always kept there), tiles cropped where they wrap best, recolours and hand-edited frames (the lever-down switch, the keypad's green light, animated water) derived from their shipped differences.
- **Some frames stay 1×:** anything without a confident match (mostly hand-drawn muzzle flashes and frames made from a generation that wasn't saved), anything that would sit more than 4 px out of place, hand-drawn art, and the HUD and menus, which are pixel art by design.
- **A review page** (`/tools/hd-review.html` under `npm start`) shows every frame next to its 1× version and its raw box, worst match first, and writes the map back with any "keep 1×" choices.

## Consequences

- The raws in `art-source/` are now load-bearing: deleting or replacing one changes the high-res set. Keep saving every raw, unmodified, as the pipeline already asks.
- New art gets a high-res version by running `npm run match:hd` and `npm run build:hd` after it's finished. Nothing extra per image.
- High-res frames show what the 1× hand cleanup hid: AI glitches in hands and small differences between animation frames. The review page is where to catch them.
- A few textures were rebuilt by hand at 1× (the sandbags were re-laid on a 16 px grid), so their high-res version has the raw's layout, not the shipped one.
- Using the set in the game (mipmapped sampling, a logical size for sprites, an Art detail setting) is the next step and needs its own change to the engine.

## Alternatives considered

- **True-colour high-res art:** more faithful to the raws, but it would look like a different game next to the palette-locked HUD, would need a separate glow mask, and is several times larger.
- **Upscaling the 1× art with a pixel-art scaler (xBR, hqx):** no new detail; just smoother versions of the noisy frames.
- **Redrawing frames from the raws by hand:** best quality, but 400+ frames of work and no way to keep up with new art.
- **Recording crop boxes going forward only:** only 110 of the existing frames have records, and they don't name the raw file.
