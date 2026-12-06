# 0020. Paint decals into the floor and wall passes, kept per cell and per face

- **Status:** Accepted
- **Date:** 2026-12-06
- **Builds on:** [ADR 0010](0010-placeholder-art.md), [ADR 0018](0018-detail-levels-for-high-res-art.md)

## Context

The asset list has had decals since the start (`dcl_*`: blood on floors and walls, scorch marks, puddles, bullet holes), but version 1 had nothing to draw them with: everything that isn't a wall or a flat is a billboard that turns to face you. Decals turned up in level files as invisible markers.

A decal has to lie on its surface: stay put as you walk round it, be lit like what it's on, go behind sprites and get cut off by nearer walls. Bullet holes and blood from fights also have to appear during play, as often as a shotgun fires, without the frame time growing with the length of a fight.

## Decision

- **Decals are drawn by the passes that draw their surface.** The wall pass, after drawing a column, draws the decals on the face it hit over that column. The floor pass, per pixel, tries the decals on that floor cell before the floor texel. They're shaded with the surface's light, use its detail level, and the depth buffer and sprite pass treat them as part of the surface. There's no separate flat-sprite pass.
- **They're stored where the passes look.** `src/engine/decals.js` keeps floor decals in a map from cell to list (a turned decal is listed in every cell its square touches) and wall decals in a map from wall face (`cell × 4 + face`) to list. A cell or face without decals costs one map lookup a cell, not a pixel.
- **Levels place them as things.** A `dcl_*` thing becomes a floor decal at its x, y turned to its `angle`, or, for a decal whose manifest `surface` tag is `wall`, a decal on the first wall within 1.5 cells the way its `angle` points, at height `z`. `size` overrides the size its canvas gives it.
- **Play leaves them, in capped pools.** Hitscan shots that hit a wall leave a bullet hole; bodies leave blood on the floor; hits sometimes spray blood on a nearby wall; explosions (not acid) leave a scorch. Each kind has its own pool (holes 96, blood 64, scorch 24) and the oldest of a kind goes when its pool is full, so a long shotgun fight doesn't wipe the blood. Decals from the level file never go.
- **Placeholders are flat.** Until the art exists, `placeholder.js` draws splats, drips, holes, soot and puddles with no outline, since play-made decals are on screen all the time.

## Consequences

- Decals cost nothing where there are none: the reference picture and the bench are unchanged. With every pool full and in view they add about 10% to a 1× frame and 25% to a 2× frame (about 1 ms).
- Decals can't hang over an edge. A floor decal over a wall cell isn't drawn there, and a wall decal is cut at the edge of its face; a big splat in a corner is two decals.
- Doors and door jambs get no decals: they move, and a hole that slides away with a door would look wrong.
- A wall that changes (a collapse, a floor change) keeps whatever decals are on its faces; a removed wall's decals are simply never hit.
- Play-made decals aren't saved; a level restart starts clean.

## Alternatives considered

- **Flat sprites** (quads lying on the floor or against a wall, drawn after the walls with their own projection): a third renderer to keep in step with the shearing, the depth buffer and detail levels, and every decal costs its full screen area even under another decal.
- **Baking into a copy of the surface texture:** exact and free to draw, but every cell or face with a decal needs its own texture copy at every detail level, and play-made decals would rebuild them mid-frame.
- **One shared cap:** simpler, but a fight's bullet holes push out its blood first.
