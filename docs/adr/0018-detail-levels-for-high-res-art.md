# 0018. Draw high-res art through detail levels, kept as palette indices

- **Status:** Accepted
- **Date:** 2026-12-05
- **Builds on:** [ADR 0016](0016-render-scale-for-the-3d-view.md), [ADR 0017](0017-high-res-art-from-raw-sources.md)

## Context

[ADR 0017](0017-high-res-art-from-raw-sources.md) built `assets-hd/`, the art at 4× the pixel density, lined up block for block with the shipped frames. To use it, the renderer has to handle three things:

- **Gameplay must not change.** Hit tests read a frame's pixels (`Texture.span`), and sprite and weapon sizes come from their pixel size.
- **One density doesn't fit every distance.** A 256 × 256 wall drawn 20 pixels tall skips most of its texels, and shimmers worse than the 64 × 64 one.
- **Memory.** Stored like the 1× art (4 bytes of colour and 1 glow byte per pixel), a level's high-res art took 212–324 MB in Chrome. Weapons alone were 117 MB, because every weapon is loaded on every level.

## Decision

- **A texture keeps its 1× pixels** for gameplay, and in High mode carries `detail`: the frame at 4×, 2×, 1×, ½× and ¼×, each halved from the one above (averaged, back on the palette, glowing only where most of its source pixels glow). Gameplay code doesn't change.
- **The renderer picks a level per surface:** per wall column, per floor or ceiling row, for the sky, per sprite and for the weapon. It takes the densest level whose texels still cover at least 1 / 1.35 screen pixels, so close art gets every pixel and distant art is averaged instead of shimmering. Sizes and positions come from the 1× texture. Without detail levels it draws the 1× texture exactly as before; the golden-image test holds Classic to the pixel.
- **Levels are stored as palette indices,** one byte per pixel. The 4× and 2× levels become drawable textures only when drawn, in a cache of at most 64 MB, least recently drawn dropped first and never one drawn in the last frame. The smaller levels are always drawable.
- **High-res art streams in** from workers that fetch, decode and build the levels (`src/engine/detail-worker.js`). A level starts as fast as in Classic, drawn at 1× until each frame's levels arrive.
- **Settings → Art detail:** Auto (default), Classic, High. Auto picks High unless the browser has no WebGL or reports less than 4 GB of memory. Switching attaches or drops the levels of everything loaded, without reloading the level. `?art=` overrides it for a visit.

## Consequences

- With High on, a level uses 60–110 MB for its art (Chrome, measured on Main Street, St. Agnes and the Bloom), against 212–324 MB stored the plain way.
- Frame times are unchanged within measurement noise at every render scale. Expanding a 4× frame the first time it's drawn costs a fraction of a millisecond, a few milliseconds for the biggest bosses and weapons.
- The levels' look changes with distance: up close the AI art at full detail, far away an averaged, calmer version. Mid-range switches between levels can show as a faint line across a floor.
- High mode at render resolution 1× already looks different from Classic: distant art is averaged instead of sampled.
- Anything without a high-res version (13 weapon frames, hand-drawn art, placeholders) draws at 1× next to high-res art.

## Alternatives considered

- **Swap in the 4× textures as the textures:** breaks hit tests and sizes, and shimmers in the distance.
- **Index-colour sampling in the renderer's inner loops:** no expansion cache, but every inner loop would need a second version, and Classic would have to change too.
- **Load only the weapons the player has:** saves memory on early levels only; late in the campaign the player carries all of them.
- **Tie Auto to the render resolution:** with detail levels, High looks right at any resolution, so the deciding factor is memory, not speed.
