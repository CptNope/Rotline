# Changelog

All notable changes to Rotline are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Art bible: palette, lighting rules, canvas sizes, animation states, file naming and the AI-to-pixel-art pipeline (`docs/ART_BIBLE.md`).
- Game design doc: setting, zones, modes, weapons, enemies and items (`docs/DESIGN.md`).
- Level-systems doc: shared level file, trigger actions, level editor and procedural generator (`docs/LEVEL_SYSTEMS.md`).
- Architecture decision records 0001–0009 (`docs/adr/`).
- Asset source list for 649 images across 11 categories (`tools/asset-source.mjs`), with a build script that generates `assets/manifest.json`, `docs/ASSETS.md`, `docs/PROMPTS.md` and the palette files.
- 40-colour palette as `.gpl`, `.hex` and a swatch PNG (`assets/palette/`).
- Asset checker for size, palette, alpha and file names (`npm run check:assets`).
- `AGENTS.md` with instructions for the image-generation agent.
- Roadmap (`ROADMAP.md`).
