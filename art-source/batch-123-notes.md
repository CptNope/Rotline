# Batch 123 — spinning biohazard menu cursor

Correction: batch 125 supplies raw-v2.png with the turned symbol's lower-right arm restored and fixes source sampling at the first frame's right edge. The current processor samples both corrected source cells directly at one shared scale. Measurements in batch-123-processing.json and batch-125-check.json supersede the original batch measurements recorded below. The original source and initial batch record below are retained for history.

Completed Tier 2 `ui_menu_cursor`, two transparent 16 × 16 frames with hazard amber (palette 36) and a one-pixel Night outline (palette 0). The second frame is a 60-degree clockwise turn of the same source geometry. Both stay within a 13 × 13 bounding area and leave clear canvas margins.

Generated with the built-in imagegen tool, with `assets/ui/ui_statusbar.png` attached as the required material reference. The unmodified 1774 × 887 strip is `ui_menu_cursor/raw.png`. The exact manifest job, negative, augmented prompt, reference and transparency setting are in `batch-123-prompts.json`.

Rebuild with `node art-source/batch-123-process.mjs`. The first source symbol is the canonical shape. Its amber bounding box is [133,139,754,743], fitted uniformly to an 11-texel body around native centre (7.5,7.5). The second pose is rotated in source space BEFORE nearest-neighbour native sampling, preserving the same geometry while avoiding a second resampling of tiny pixels. The generated second source cell is retained as an orientation reference, not exported independently. The processor thresholds source alpha/amber, applies uniform palette amber, and creates the same one-pixel Night outline for each pose. The editable inspection grids use A for palette 36, # for palette 0, and . for transparency.

The frames contain 34/42 amber pixels and 106/117 total opaque pixels. Their amber centroids differ by less than 0.05 pixel; 38 amber-mask pixels change between poses, making the turn distinct. The slight raster coverage difference is from rotating before native sampling. Alpha is binary. Hazard amber is the specified UI accent; the menu displays these as CSS images.

Validation: every existing asset passes the checker and all 34 local workspace tests pass. `batch-123-loading.mjs` loads both real frames through the workspace AssetStore, checks frame wrapping and distinct pixels, then executes upstream `skin.url` with an in-memory canvas adapter. The decoded 32 × 16 strip matches both native frames exactly. The current skin source binds this strip to --rl-cursor and uses a 360 ms two-state CSS animation (180 ms per frame). The packaged preview uses that timing. This is an offline strip/asset check, not a browser capture.

The HD matcher and builder were run. UI stays native under the art bible and HD category policy. All 509 previous HD PNGs, the index and map remain unchanged; the generated diagnostic report is excluded. No engine, level, logo or press-media changes.

Tier 2: 405/450 frames (90%). `assets/present.json` adds only the two cursor frames. All unrelated upstream files are preserved.

