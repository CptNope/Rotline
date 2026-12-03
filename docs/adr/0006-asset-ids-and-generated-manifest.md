# 0006. Use asset IDs as file names, and generate the manifest from one source file

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Three readers need the asset list: people (tables), the image-generation agent (jobs, prompts, output paths) and the game (IDs, sizes, tags for the level generator). Kept by hand in three places, they would drift apart.

## Decision

- Every asset has an ID that is also its file name stem, with a category prefix (`tex_`, `enm_`, `wpn_` …), the zone code where it applies, then the state, angle and frame: `enm_shambler_walk_a1_f3.png`.
- `tools/asset-source.mjs` is the only hand-edited list. `npm run build:assets` generates `assets/manifest.json`, `docs/ASSETS.md`, `docs/PROMPTS.md` and the palette files from it.
- The build fails if the totals drift from the numbers in the art bible.
- `npm run check:assets` checks every PNG against the manifest: size, palette, alpha and unknown file names.

## Consequences

- One edit updates the tables, the prompts and the game's asset list.
- The image agent can work straight from JSON: each job lists its prompt, reference image and output paths.
- Generated files must never be edited by hand. AGENTS.md says so.
- The game's loader can find every frame from the ID and the manifest, with no separate atlas config.

## Alternatives considered

- **A spreadsheet:** easy for people, poor for agents and code.
- **Hand-written JSON:** no single readable view, and no drift check.
