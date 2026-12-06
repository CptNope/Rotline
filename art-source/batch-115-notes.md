# Batch 115 — Hive Heart spore

Completed Tier 2 `fx_spore`: two pulsing fungal-projectile phases, 32×32 native and 128×128 HD. The shell retains nearly the same footprint while its four green pores open and brighten. The review GIF approximates the projectile's 12 fps timing with 80/90 ms delays.

Generated one two-cell sheet using built-in image_gen. The unmodified source is `fx_spore/raw.png`; the full original prompt, negative and production directions are in `batch-115-prompts.json`. The Hive Heart reference `references/bos_hiveheart_ref.png` was reviewed for its rust-red ridges, pale seams and green pore motif; that material direction is described in the generation prompt.

Run `node art-source/batch-115-process.mjs` to reproduce the native files. Both cells use the same square source scale and origin. Magenta is keyed out, sampling is nearest-neighbour, alpha is binary and palette quantization has no dithering. Muted brown/red and pale seams remain non-emissive; only green/lime pore interiors use fullbright indices 38–39. Native occupied areas are 346/365 pixels with 19/81 emissive pixels. The phases differ by 201 native texels, including 31 silhouette texels.

Run `node tools/hd-match.mjs --only fx_spore`, `node art-source/batch-115-hd-crops.mjs`, then `node tools/build-hd.mjs`. Reviewed source bounds map through the shared cell transform. Explicit normal and glow palette restrictions preserve the material separation. Reviewed crop scores: 0.112 and 0.119. No HD PNG was edited by hand.

Validation: the native asset checker and all 34 workspace tests pass. The batch check verifies dimensions, exact palette, binary alpha, margins, stable mass/origin, distinct outlines and a clear pore-emission pulse. All 507 prior HD PNGs and 488 prior HD-map entries remain unchanged. `batch-115-playback.mjs` exercises the engine Projectile and AssetStore classes with the real native PNGs and the Hive Heart attack configuration: the projectile moves and cycles 0/1/0/1 with no placeholders. The animation source was checked against upstream at the recorded reference; HD exports are validated separately.

The repository's capture script refreshed `s10_hive_heart` and its thumbnail. The new spore is visible in the real-game shot. Capture baseline, overlay and image checks are recorded in `batch-115-capture.json`; no video reel uses this still. No engine, level or decal-asset changes.

Tier 2 now has 395/433 frames (91%).
