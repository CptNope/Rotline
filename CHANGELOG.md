# Changelog

All notable changes to Rotline are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Playable engine: a 384 × 216 software raycaster with textured walls, floors and ceilings, a sky panorama, per-cell lighting with distance shading, fullbright colours, billboard sprites and sliding doors with jambs (`src/engine/`).
- Gameplay: movement and collision, all 8 weapons (melee, hitscan, flame cone, thrown pipe bombs) with magazines and reloads, enemy AI for every enemy and boss type, pickups, keycards, power-ups, secret doors, explosions and toxic clouds (`src/game/`).
- Data-driven triggers: open, close, lock, unlock, spawn, collapse, light, sound, message, alarm, wait, trigger, end.
- HUD: status bar, reactive survivor portrait, messages, automap, pause, death and level-complete screens.
- Placeholder art for every missing PNG, in palette colours and at the right size, so the game runs before the art exists.
- `assets/present.json`, written by `npm run check:assets`, so the game only requests PNGs that exist.
- First level, Main Street (`levels/z1_main_street.json`), and `levels/index.json`.
- Test suite (`npm test`): level integrity, ray casting, palette-correct placeholders for all 649 images, and gameplay simulations.
- `npm start` dev server, `docs/ENGINE.md`, ADRs 0010 and 0011.

- Art bible: palette, lighting rules, canvas sizes, animation states, file naming and the AI-to-pixel-art pipeline (`docs/ART_BIBLE.md`).
- Game design doc: setting, zones, modes, weapons, enemies and items (`docs/DESIGN.md`).
- Level-systems doc: shared level file, trigger actions, level editor and procedural generator (`docs/LEVEL_SYSTEMS.md`).
- Architecture decision records 0001–0009 (`docs/adr/`).
- Asset source list for 649 images across 11 categories (`tools/asset-source.mjs`), with a build script that generates `assets/manifest.json`, `docs/ASSETS.md`, `docs/PROMPTS.md` and the palette files.
- 40-colour palette as `.gpl`, `.hex` and a swatch PNG (`assets/palette/`).
- Asset checker for size, palette, alpha and file names (`npm run check:assets`).
- `AGENTS.md` with instructions for the image-generation agent.
- Roadmap (`ROADMAP.md`).
