# 0010. Draw placeholder art for any missing PNG

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Coding starts before the sprites exist, and art arrives a few files at a time from an image AI. The engine has to be playable at every point in between, and art must drop in without code changes.

## Decision

The asset store resolves every frame through the manifest. If the PNG exists it's used. If not, `src/engine/placeholder.js` draws a stand-in at the manifest's canvas size, in palette colours only, shaped by asset type and keywords in its subject: humanoid zombies with glowing eyes and per-state poses, guns with recoil and reload offsets, brick, tile and metal walls, and so on. Walls carry a small ID label so you can see what goes where.

`npm run check:assets` writes `assets/present.json`, the list of PNGs that exist. The game only requests those, so missing art causes no 404s.

## Consequences

- The game is fully playable with zero art, and each new PNG replaces its placeholder on the next reload.
- Placeholders follow the same rules as real art (size, palette, alpha), and a test checks all 649 of them.
- `present.json` must be regenerated after adding art. AGENTS.md says so, and the checker does it.
- Placeholder code is throwaway. Once the art is complete it could be deleted, but it costs nothing at runtime when the PNGs exist.

## Alternatives considered

- **A single "missing" checkerboard:** simpler, but unplayable: you can't tell a zombie from a barrel.
- **Export placeholders as PNG files:** they'd mix with real art in `assets/` and confuse the progress check.
