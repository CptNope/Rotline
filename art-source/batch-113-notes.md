# Batch 113 — lingering toxic cloud

Completed Tier 2 `fx_toxic_cloud`, four billowing loop phases, 64×64 native and 256×256 HD. This cloud is non-emissive as specified in the manifest. The review GIF approximates the engine's 14 fps timing with 70/70/70/80 ms delays.

Generated one sheet using built-in image_gen. The unmodified source is `fx_toxic_cloud/raw.png`; the complete original prompt, negative and production directions are in `batch-113-prompts.json`.

Run `node art-source/batch-113-process.mjs` to reproduce the native files. All cells keep the same square source scale and center origin. Lobes, curls and internal gaps shift while the overall footprint and mass remain steady. Native occupied areas are 1441, 1466, 1438 and 1466 pixels. Magenta is keyed out, sampling is nearest-neighbour, alpha is binary and quantization has no dithering. Only non-emissive green indices 18–22 are used; there are no fullbright pixels.

Run `node tools/hd-match.mjs --only fx_toxic_cloud`, `node art-source/batch-113-hd-crops.mjs`, then `node tools/build-hd.mjs`. Source crops map through the shared cell transform. The existing `normalPalette` restriction keeps HD colours in the same five muted greens. Reviewed source scores: 0.078, 0.081, 0.080, 0.080. No HD PNG was edited by hand.

Validation: the native asset checker and all 34 art-workspace tests pass. The batch check verifies dimensions, exact non-emissive palette, binary alpha, clear margins, distinct frames, stable coverage and all four silhouette transitions including wraparound. All 503 previous HD PNGs and 484 previous HD-map entries remain unchanged.

`batch-113-playback.mjs` uses the real engine `Effect` and `AssetStore` classes with the actual native PNGs and the hazmat enemy's cloud lifetime/configuration. It verifies two full frame cycles, no placeholders or glow, the hazard callback configuration, and expiry after about five seconds at 60 simulation steps per second. The Effect class was checked against upstream at the recorded reference; results and its source hash are in `batch-113-playback.json`. HD exports are validated separately. No engine, level, decal-asset or press-media changes.

Tier 2 now has 391/433 frames (90%).
