# Batch 126 — menu button states

Completed Tier 2 `ui_button`: three fully opaque 48 × 16 frames in the engine's expected order: idle, chosen, switched on. They share the gunmetal panel style, exact 4-pixel nine-slice borders and flat 40 × 8 faces. Idle uses Ash (palette 1), chosen uses hazard amber (36), and switched on uses dark amber-brown (10) with an amber border. These are interaction states, not a looping animation.

Generated with the built-in imagegen tool using `assets/ui/ui_statusbar.png` and `assets/ui/ui_panel.png` as references. The unmodified 2172 × 724 source strip is `ui_button/raw.png`. `batch-126-prompts.json` records the manifest job, its negative, references and actual augmented prompt.

Rebuild: `node art-source/batch-126-process.mjs`. Each source cell is cropped to its plate and sampled by nearest-neighbour through 4-pixel native corner pieces, with 40-pixel source corner cuts. Palette quantization uses no dithering. Modal cleanup makes edge bands uniform along their stretch axis; each 320-pixel face is filled with its prescribed state colour. No words or symbols are baked into any frame. Exact source boxes, cuts, palettes and cleanup counts are in `batch-126-processing.json`.

Validation: every existing asset passes the checker and all 34 local workspace tests pass. `batch-126-loading.mjs` loads all three real frames without placeholders, runs the current upstream skin's PNG URL function with an in-memory canvas adapter, and checks exact PNG pixels. The current CSS mappings are inspected: --rl-button uses frame 0, --rl-button-chosen frame 1, and --rl-button-on frame 2, with 4-pixel border-image cuts, fill and stretch.

Offline stretch checks cover 48 × 16, 120 × 20, 160 × 24 and 240 × 32 for every state, including 2×/3× UI scaling. Corners remain pixel-identical at the corresponding scale, centres remain flat, and all pixels are opaque. The preview includes sample labels drawn afterwards with the game's existing ui_font_small sheet in the CSS label colours. Those words are only in the preview; the shipped button faces stay blank. These are offline asset/layout checks, not browser captures.

The HD matcher and builder were run. UI remains native under the art bible and HD category policy. All 509 previous HD PNGs, the map and index are unchanged; the generated diagnostic report is excluded. No engine, level, cursor, logo, panel or press-media changes.

Tier 2: 409/450 frames (91%). `assets/present.json` adds only the three button frames. All unrelated upstream files are preserved.

