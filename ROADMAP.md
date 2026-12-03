# Roadmap

Phases in order, with the art each one needs. No dates yet: each phase ends at a gate, not a deadline. Art progress is tracked by `npm run check:assets`.

```mermaid
flowchart LR
    P0[0 Foundations<br/>docs, manifest, palette]:::done --> P1[1 Prove the pipeline<br/>3 assets]
    P1 --> P2[2 Engine core]
    P2 --> P3[3 Level editor]
    P3 --> P4{4 Vertical slice<br/>tier 1: 151 images<br/>Is it fun?}
    P4 -- yes --> P5[5 Campaign Z2-Z7<br/>tier 2: 422 images]
    P4 -- yes --> P6[6 Scavenge mode<br/>procedural generator]
    P5 -- each zone kit --> P6
    P5 --> P7[7 Polish<br/>tier 3: 76 images]
    P6 --> P7
    P7 -.-> P8[8 Optional<br/>5-angle enemies]
    P4 -- no --> P2
    classDef done fill:#52663B,color:#F2ECE0,stroke:#34452A
```

## Phase 0: Foundations ✅

- [x] Art bible, design doc, level-systems doc and ADRs
- [x] Asset source list, generated manifest, asset list and prompt book (649 images)
- [x] 40-colour palette files and swatch
- [x] Asset checker (`npm run check:assets`)

## Phase 1: Prove the pipeline

Gate: three finished assets look like one game, in a real raycaster.

- [ ] `tex_z1_brick_a` through the full pipeline
- [ ] `enm_shambler_ref` reference sheet
- [ ] `enm_shambler` walk strip (4 frames)
- [ ] A bare raycaster that shows them
- [ ] Adjust the palette, templates or pipeline now if they don't hold up, before making 600 more images

## Phase 2: Engine core

Gate: a test map you can walk, with sprites, doors and the status bar.

- [ ] Raycaster with floor and ceiling casting at 384 × 216 ([ADR 0001](docs/adr/0001-raycaster-engine.md), [ADR 0002](docs/adr/0002-internal-resolution-384x216.md))
- [ ] Billboard sprites, distance shading, fullbright colours
- [ ] Manifest-driven asset loader
- [ ] Movement, collision, doors, switches, keycards
- [ ] Level file loader ([ADR 0007](docs/adr/0007-shared-level-file-format.md)) and trigger runner ([ADR 0008](docs/adr/0008-data-driven-triggers.md))
- [ ] Weapon view, firing, enemy AI (chase, attack, pain, death)
- [ ] Status bar and portrait
- [ ] Deploy to GitHub Pages from `main`

## Phase 3: Level editor

Gate: the Main Street level can be built and played from the editor.

- [ ] Grid painting for walls, floors and ceilings from the manifest
- [ ] Thing placement with sprite icons and `ed_icons` markers
- [ ] Trigger rectangles and action lists
- [ ] Play-test in the engine from the editor
- [ ] Save and load in `levels/`

## Phase 4: Vertical slice (tier 1: 151 images)

Gate: one scripted Main Street level that's fun to replay. If it isn't, go back to the engine, not forward to more art.

- [ ] All tier 1 art (`npm run check:assets -- --tier 1` at 100%)
- [ ] Fire axe, pistol and shotgun
- [ ] Shambler and Runner, plus shared gibs
- [ ] Z1 textures, core pickups, red and blue keycards
- [ ] At least one scripted ambush and one collapse
- [ ] Title screen, status bar, portrait, fonts

## Phase 5: Campaign, Z2 to Z7 (tier 2)

One zone at a time: its textures, then its enemies, then its boss, so every zone ships complete and playable.

- [ ] Z2 The Overpass
- [ ] Z3 St. Agnes Hospital
- [ ] Z4 The Underline, plus the Abomination
- [ ] Z5 The Foundry
- [ ] Z6 The Rotline, plus the Warden
- [ ] Z7 The Bloom, plus the Hive Heart
- [ ] Remaining weapons: sawn-off, rifle, nail gun, flamethrower, pipe bombs

## Phase 6: Scavenge mode

Starts after the slice, on the finished Z1 kit. Each later zone adds its kit when it ships ([ADR 0009](docs/adr/0009-campaign-handbuilt-scavenge-procedural.md)).

- [ ] Seeded BSP rooms and corridors
- [ ] Room types per zone; fill in `rooms` and `weight` tags in the manifest
- [ ] Texture, prop, enemy and item placement by budget
- [ ] Lock-and-key graph and reachability check
- [ ] Run structure: start, extraction, score

## Phase 7: Polish (tier 3: 76 images)

- [ ] Screamer and Raider firebug
- [ ] Decals (if the engine supports flat sprites)
- [ ] Remaining textures, props and FX
- [ ] Sound and music
- [ ] Settings, save games, accessibility options

## Phase 8: Optional

- [ ] 5-angle idle and walk for every enemy, about 260 frames ([ADR 0004](docs/adr/0004-front-only-enemy-sprites.md))
- [ ] Procedural filler levels inside the campaign
