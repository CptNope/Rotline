# Batch 129 — touchscreen control icons

Completed Tier 2 `ui_icons_touch`: six 24 × 24 transparent icons in the game's expected order: fire (muzzle burst), use (open hand), reload (magazine), next weapon (pistol and curved arrow), map (folded map), pause (two bars). The source and native previews were visually reviewed for all five hand digits, the complete curved arrow, and clear separated pause bars. No round button backgrounds or labels are baked into the assets.

Generated with the built-in imagegen tool, attaching `ui_statusbar` as the required material reference. The unmodified 2172 × 724 source strip is `ui_icons_touch/raw.png`. The manifest job, negative, actual augmented prompt, reference and transparency setting are in `batch-129-prompts.json`. The six frames are distinct control symbols, not motion frames.

Rebuild with `node art-source/batch-129-process.mjs`. The processor isolates each source cell's light-grey face, samples with nearest-neighbour using distances between source pixel centres, quantizes to neutral palette indices 3–7 without dithering, and creates a consistent one-pixel Night outline. Body fit is 18 pixels around (11.5,11.5), keeping the final footprint at most 20 × 20 with a minimum two-pixel clear margin on every side. Alpha is binary and no emissive colours are used. Exact source face boxes and measurements are recorded in `batch-129-processing.json`.

Validation: every existing asset passes the checker and all 34 local workspace tests pass. `batch-129-loading.mjs` loads six real textures without placeholders and executes the current upstream `TouchControls.icons` method with an in-memory root/style adapter. The callback requests frames 0–5 in the correct fire/use/reload/next/map/pause order, and every decoded PNG produced by upstream `skin.url` matches its native icon. The actual touch control class enables its icon mode. The class constructor and live touch handlers are not invoked; this is an offline art-binding check, not a browser/touchscreen capture.

Palette, binary alpha, two-pixel margins, distinct frames, 1×/2× resizing and the pause symbol's two separated components are checked in the packaged preview/validation step. The game continues to draw the button shapes and handles input through its existing code.

The HD matcher and builder were run. UI remains native by the art bible and HD category policy. All 509 prior HD PNGs, the map and index remain unchanged; the generated diagnostic report is excluded. No engine, level, other UI art, logo or press-media changes.

Tier 2: 419/450 frames (93%). `assets/present.json` adds only these six icon frames. All unrelated upstream files are preserved.

