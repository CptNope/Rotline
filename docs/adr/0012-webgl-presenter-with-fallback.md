# 0012. Present the frame through a WebGL filter pass, with a 2D fallback

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

The game renders into a 384 × 216 buffer. Scaling by whole numbers keeps pixels crisp, but leaves wide black borders on common screens: 1440p fits only 6×, which leaves about 130 px of border on each side. Players also asked for the pixel art to look better at full resolution.

## Decision

The software renderer stays as it is. A presenter (`src/engine/present.js`) puts its output on screen through one WebGL quad:

- **Sharp-bilinear scaling** fills the screen at any size; only the one-pixel seams between source pixels are blended.
- **Bloom** comes only from an emissive layer the renderer writes alongside the frame (every fullbright pixel, see [ADR 0003](0003-fixed-40-colour-palette.md)), blurred at half resolution in two separable passes. Only lights, fire, flashes, acid and eyes glow.
- **Scanlines and a vignette** are optional, and scanlines switch off below 3 screen pixels per game pixel to avoid moiré.

Three presets: **Arcade** (default: all of the above), **Clean** (sharp scaling only) and **Off** (whole-number nearest scaling, the original look). V cycles them, the choice is remembered in browser storage, and `?video=` overrides it. Without WebGL, the presenter falls back to a 2D canvas with whole-number scaling.

## Consequences

- The game looks right on any screen size, and glowing things finally look like they glow.
- Gameplay code and tests don't change. The glow layer is unit-tested headless.
- GPU cost is a fraction of a millisecond: two 384 × 216 texture uploads, four half-resolution blur passes and one full-screen pass.
- Smoothing upscalers (xBR, HQx) are deliberately not offered: they blur hand-cleaned pixel art.

## Alternatives considered

- **CSS-only filters (`image-rendering`, overlays):** can't do sharp-bilinear or emissive-only bloom.
- **Moving the whole renderer to WebGL:** a rewrite for no visible gain at this resolution.
