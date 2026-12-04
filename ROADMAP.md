# Roadmap

Phases in order, with the art each one needs. No dates yet: each phase ends at a gate, not a deadline. Art progress is tracked by `npm run check:assets`.

```mermaid
flowchart LR
    P0[0 Foundations<br/>docs, manifest, palette]:::done --> P1[1 Prove the pipeline<br/>3 assets]
    P1 --> P2[2 Engine core]:::done
    P2 --> P3[3 Level editor]:::done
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

## Phase 1: Prove the pipeline (next)

Gate: three finished assets look like one game, in the real engine.

- [ ] `tex_z1_brick_a` through the full pipeline
- [ ] `enm_shambler_ref` reference sheet
- [ ] `enm_shambler` walk strip (4 frames)
- [x] A raycaster that shows them (the engine picks up new PNGs on reload)
- [ ] Adjust the palette, templates or pipeline now if they don't hold up, before making 600 more images

## Phase 2: Engine core ✅

Gate: a test map you can walk, with sprites, doors and the status bar. See [docs/ENGINE.md](docs/ENGINE.md).

- [x] Raycaster with floor and ceiling casting at 384 × 216 ([ADR 0001](docs/adr/0001-raycaster-engine.md), [ADR 0002](docs/adr/0002-internal-resolution-384x216.md))
- [x] Billboard sprites, distance shading, per-cell light, fullbright colours, sky panorama
- [x] Manifest-driven asset loader with placeholder art ([ADR 0010](docs/adr/0010-placeholder-art.md))
- [x] Movement, collision, sliding doors with jambs, switches, keycards, secret doors
- [x] Level file loader ([ADR 0007](docs/adr/0007-shared-level-file-format.md)) and trigger runner ([ADR 0008](docs/adr/0008-data-driven-triggers.md))
- [x] All 8 weapons, enemy AI for every enemy and boss type (wake, chase with flow field, attack, pain, death, gibs)
- [x] Status bar, reactive portrait, messages, automap, death and level-complete screens
- [x] Test suite (`npm test`)
- [ ] Turn on GitHub Pages: Settings → Pages → Deploy from branch `main`, folder `/` (root)

## Phase 3: Level editor ✅

Gate: the Main Street level can be built and played from the editor. See [LEVEL_SYSTEMS.md](docs/LEVEL_SYSTEMS.md#the-editor).

- [x] Grid painting for walls, floors and ceilings from the manifest (brush, rect, flood fill, pick)
- [x] Thing placement with sprite icons and `ed_icons` markers
- [x] Trigger rectangles, use triggers and action lists; light areas
- [x] Live problem list from the shared level validator
- [x] Playtest in the engine from the editor, from the start or the cursor
- [x] Save and load in `levels/`, undo and redo, autosave

## Phase 4: Vertical slice (tier 1: 151 images)

Gate: one scripted Main Street level that's fun to replay. If it isn't, go back to the engine, not forward to more art.

- [ ] All tier 1 art (`npm run check:assets -- --tier 1` at 100%)
- [x] Fire axe, pistol and shotgun
- [x] Shambler and Runner, plus shared gibs
- [x] Main Street level: shop, alley, corridor, key door, secret, exit (`levels/z1_main_street.json`, hand-written for now)
- [x] Scripted ambushes, a power failure, a lever-locked door and a collapsing barricade
- [ ] Rebuild or polish the level in the editor once phase 3 lands
- [ ] Playtest: is it fun?

## Phase 5: Campaign, Z2 to Z7 (tier 2)

One zone at a time: its textures, then its enemies, then its boss, so every zone ships complete and playable.

- [x] Z2 The Overpass, layout and scripting (`levels/z2_overpass.json`); art still mostly placeholders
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
