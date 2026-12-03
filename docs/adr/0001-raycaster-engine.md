# 0001. Use a 2.5D raycaster on HTML5 canvas, not ray tracing

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

The brief was a "ray tracing 3D shooter, Doom / Duke Nukem style". Those games don't ray trace. Wolfenstein 3D is a raycaster, Doom uses BSP sector rendering, and Duke Nukem 3D uses the Build portal engine. All three draw textured walls and flats, and every enemy, item and prop is a flat billboard sprite.

Real ray tracing needs 3D models. That fights the plan to make every asset as 2D pixel art with an image AI, and it is heavy for a browser game.

## Decision

Build a grid-based raycaster with floor and ceiling casting, rendered on an HTML5 canvas. Walls are 64 × 64 textures on a cell grid. Characters, items and props are billboard sprites anchored bottom-centre and scaled by distance. The engine darkens by distance and sector light level, except for fullbright palette colours.

## Consequences

- Every asset is a 2D image, which suits AI generation and hand cleanup.
- The grid map format makes the level editor and the procedural generator straightforward ([ADR 0007](0007-shared-level-file-format.md)).
- No slopes or rooms-over-rooms in version 1. Moving to a Build-style sector engine later would keep every texture and sprite unchanged.
- Boxy props (cars, dumpsters) look flat as billboards, so level design puts them against walls.

## Alternatives considered

- **True 3D with WebGL and models:** wrong look, and the AI can't produce consistent 3D models cheaply.
- **Build-style sector engine now:** more expressive maps, but much more engine and editor work before the game is playable.
