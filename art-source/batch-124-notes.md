# Batch 124 — riveted menu panel

Completed Tier 2 `ui_panel`, a fully opaque 48 × 48 gunmetal plate matching the status bar, with four corner rivets and restrained rust. It has an exact 8-pixel nine-slice border around a flat 32 × 32 Ash (palette 1) centre. The side bands are uniform along their stretch direction; scuff detail stays in the corners. No text, symbols, selection accent or emissive colours.

Generated with the built-in imagegen tool, with `assets/ui/ui_statusbar.png` attached as the required material reference. The unmodified 1254 × 1254 source is `ui_panel/raw.png`. The exact manifest job, negative, augmented prompt, reference and background setting are preserved in `batch-124-prompts.json`.

Rebuild with `node art-source/batch-124-process.mjs`. Source cuts [0,156,1098,1254] on both axes are sampled with nearest-neighbour into native cuts [0,8,40,48]. Material is quantized without dithering to non-emissive neutral and rust colours. Modal cleanup makes each edge band uniform along its stretch direction (81 sampled pixels changed), and the centre is constrained to Ash (the sampled centre already quantized to Ash). Corner detail is retained from the source. The final canvas has 2,304 opaque pixels, binary alpha and zero fullbright pixels.

Validation: every existing asset passes the checker and all 34 local workspace tests pass. `batch-124-loading.mjs` confirms one real opaque 48 × 48 texture with no placeholders, then executes the current upstream `skin.url` function in an in-memory canvas adapter. Its decoded PNG matches the native asset. The current CSS contract uses --rl-panel with 8-pixel cuts, fill and stretch.

Offline nine-slice checks cover native 48 × 48, wide 160 × 72, tall 96 × 128, and large 320 × 128 panels, including 2×/3× UI scaling. Every corner remains pixel-identical to its source at the corresponding scale, all centres are flat Ash, and all pixels stay opaque. Preview labels describe those examples; no lettering is baked into the asset. These are offline layout checks, not browser captures.

The HD matcher and builder were run. UI stays native under the art bible and HD category policy; all 509 existing HD PNGs, the map and index are unchanged. The generated diagnostic report is excluded. No engine, level, logo or press-media changes.

Tier 2: 406/450 frames (90%). `assets/present.json` adds only the panel. All unrelated upstream files are preserved.

