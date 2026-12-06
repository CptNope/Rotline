# Batch 108 — expanding smoke

Completed Tier 2 `fx_smoke`, a four-frame expanding and dissipating puff. Native canvases are 32×32; HD canvases are 128×128. The preview plays the four frames, then pauses on an empty canvas before repeating; that empty review interval is not an extra shipped sprite.

Generated one sheet using built-in image_gen. The unmodified source is `fx_smoke/raw.png`; the full original prompt, negative and production clarification are in `batch-108-prompts.json`.

Run `node art-source/batch-108-process.mjs` to reproduce the native sprites. Every source cell uses exactly the same square transform and origin, without resizing each puff to fill its cell. The native occupied widths are 11, 21, 27, 26 pixels; opaque coverage is 85, 269, 342, 64 pixels. The last frame has an empty center and separated wisps. Dissipation uses binary transparent gaps and darker greys, as required by the palette/alpha rules.

The HD builder now supports an optional `normalPalette` map setting. Smoke uses neutral indices 0–7, preventing grey source tones and their blends from becoming khaki. The HD images are cut directly from the original unmodified raw. All entries without this setting retain their existing quantizer; glow handling is unchanged. Two tests cover neutral-ramp matching and invalid/emissive restrictions.

Run `node tools/hd-match.mjs --only fx_smoke`, `node art-source/batch-108-hd-crops.mjs`, then `node tools/build-hd.mjs`. HD crop bounds are transformed from the native occupied rectangles through the shared cell transform, so expansion and positioning persist. Reviewed source scores: 0.130, 0.150, 0.118, 0.140. No HD PNG was edited by hand.

Validation: asset checker passes; all 32 workspace tests pass. The batch check verifies dimensions, neutral palette n0–n7 only, binary alpha, clear margins, distinct frames, increasing initial bounds, reduced final coverage and an empty final center. All 485 previous HD PNGs and 466 prior HD-map entries remain unchanged. Native and HD frames were inspected on light/dark backgrounds and in the animation preview. No engine changes.

Tier 2 now has 373/433 frames (86%).
