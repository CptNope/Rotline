# Batch 128 — off/on menu checkbox

Completed Tier 2 `ui_checkbox`: two fully opaque 12 × 12 states. Off is an empty dark switch housing; on lights a solid 4 × 4 hazard-amber lamp in its middle. The housing, rivets and border remain pixel-identical between states. Exactly 16 pixels change.

Generated with the built-in imagegen tool using the status bar and menu panel as material references. The unmodified 1774 × 887 source strip is `ui_checkbox/raw.png`. The manifest job, negative, actual augmented prompt and references are recorded in `batch-128-prompts.json`.

Rebuild with `node art-source/batch-128-process.mjs`. The first source plate supplies the housing, sampled with nearest-neighbour and palette quantization without dithering. Its 6 × 6 recessed centre is flat Ash. The second source plate supplies the actual amber lamp mask, which survives as exactly the middle 4 × 4 square. Applying that mask to the same housing prevents state-to-state movement. Source boxes and processing measurements are in `batch-128-processing.json`. These are interaction states, not an animation loop, and contain no text or checkmark.

Validation: every existing asset passes the checker and all 34 local workspace tests pass. `batch-128-loading.mjs` loads two real textures without placeholders and executes the upstream skin's PNG URL encoder in an in-memory canvas. The resulting 24 × 12 strip exactly matches the native frames. The current CSS maps off to frame 0 and checked to frame 1 through background-position 100% 0. This is an offline integration check, not a browser interaction capture.

The preview checks compare both states at enlarged size and at 2×/3× UI scale. All 128 pixels outside the lamp stay unchanged; off has zero amber pixels and on has exactly 16. Both frames are palette-correct with binary opaque alpha.

The HD matcher and builder were run. UI remains native under the art bible and HD category policy. All 509 previous HD PNGs, the map and index are unchanged; the generated diagnostic report is excluded. No engine, level, cursor, slider, button, logo, panel or press-media changes.

Tier 2: 413/450 frames (92%). `assets/present.json` adds only the two checkbox frames. All unrelated upstream files are preserved.

