# 0002. Render at 384 × 216, scaled ×5

- **Status:** Accepted; amended by [ADR 0016](0016-render-scale-for-the-3d-view.md) (the 3D view can render at up to 4×)
- **Date:** 2026-12-03

## Context

Every first-person weapon, HUD and title-screen size depends on the internal resolution, so it had to be fixed before any art was made. The classic choice is 320 × 200 (4:3 with stretched pixels). Modern screens are 16:9.

## Decision

Render at 384 × 216 (16:9) and scale by an integer ×5 to 1920 × 1080 with nearest-neighbour filtering. Other displays scale to the largest integer that fits, with letterboxing.

## Consequences

- Square pixels and an integer scale: no shimmer or uneven pixels at 1080p.
- Weapon sprites are 192 × 128, the status bar is 384 × 32, and full-screen art is 384 × 216.
- About 30% more pixels to ray-cast than 320 × 200. That's fine for canvas on current hardware.

## Alternatives considered

- **320 × 200:** authentic, but 4:3 with non-square pixels, and it doesn't scale cleanly to 1080p.
- **480 × 270:** sharper, but sprites and textures would need more detail than the AI-plus-cleanup pipeline holds well.
