# 0016. Render the 3D view at 1× to 4× of 384 × 216, keep the HUD at 384 × 216

- **Status:** Accepted
- **Date:** 2026-12-03
- **Amends:** [ADR 0002](0002-internal-resolution-384x216.md)

## Context

[ADR 0002](0002-internal-resolution-384x216.md) fixed rendering at 384 × 216. With finished art in the game, that resolution throws detail away: a wall or sprite more than about three cells away is drawn with fewer screen pixels than it has texels, so nearest-neighbour sampling drops texels. Distant walls turn to noise, distant zombies lose their faces, and edges crawl as you move. The art itself looks good; the 384-pixel-wide view is what makes it rough.

## Decision

- The renderer draws two layers. The **3D view** (walls, floors, ceilings, sky, sprites, weapon) is 384 × 184 times a render scale of 1 to 4. The **HUD layer** (status bar, text, crosshair, automap, overlays, title screen) stays at 384 × 216 and is transparent over the view.
- The **weapon keeps its pixel-art size** at every scale: each texel covers scale × scale view pixels. Everything else in the view gains real resolution.
- The **presenter combines the layers on the GPU**, sampling each at its own resolution with sharp-bilinear filtering, and adds bloom to the view only.
- **Settings → Render resolution:** Auto (default), 1×, 2×, 3×, 4×. Auto measures how long frames take to draw: it steps up while the next scale should fit in 8 ms, steps down if a frame takes over 10 ms, and never goes past the screen's own resolution. `?scale=` sets it for a visit.
- Without WebGL the game renders at 1×.
- Asset sizes, the HUD layout and all 384 × 216 art are unchanged. 1× is exactly the old look.

## Consequences

- Distant walls, floors and sprites keep their detail; near ones look the same as before.
- Software rendering cost grows with the square of the scale: on the development machine about 1.5, 5, 11 and 21 ms per frame for 1× to 4×. Auto keeps it smooth; 4× by hand can drop below 60 fps on slower computers.
- Texture uploads grow with the scale too (up to about 4.5 MB per frame at 4×).
- The game no longer has a single pixel grid: the view's pixels are finer than the HUD's. That's a deliberate choice for readability, the same one source ports of 1990s shooters made.

## Alternatives considered

- **Mipmapped texture sampling at 384 × 216:** stops shimmer but makes distant art blurry rather than detailed.
- **Rendering the HUD at the higher scale too:** no gain; its art is 384 × 216 pixel art.
- **A WebGL renderer:** much faster at high resolutions, but a rewrite; the software renderer is fast enough up to 3× on ordinary machines.
