# Batch 112 — acid impact splash

Completed Tier 2 `fx_acid_splash`: four phases of a brief acid impact, 32×32 native and 128×128 HD. The effect plays once: contact, outward crown, broken arcs, sparse remaining droplets. The review GIF approximates the engine's 14 fps timing, then pauses on a blank canvas before repeating; that pause is not an extra shipped frame.

Generated one four-cell sheet using built-in image_gen. The unmodified source is `fx_acid_splash/raw.png`; the original prompt, negative and production directions are in `batch-112-prompts.json`.

Run `node art-source/batch-112-process.mjs` to reproduce the native files. All cells retain one square source scale and origin, without fitting each phase independently. Native occupied widths are 10, 23, 28 and 26 pixels; opaque areas are 54, 205, 194 and 39 pixels. The last two centers are transparent. Sampling is nearest-neighbour, alpha is binary, quantization has no dithering. Dull green rims use indices 19–21 and luminous green/lime use indices 38–39, matching the acid projectile.

Run `node tools/hd-match.mjs --only fx_acid_splash`, `node art-source/batch-112-hd-crops.mjs`, then `node tools/build-hd.mjs`. Source bounds map through the same cell transform. Reviewed source scores: 0.177, 0.170, 0.205, 0.278. No HD PNG was edited by hand.

The HD builder now supports optional `glowPalette` restrictions alongside `normalPalette`. Splash entries use `[38,39]`, preventing source-edge blends from quantizing to warm fire colours. The restriction must contain every native emissive colour so the native-glow preservation pass remains consistent. Entries without the setting retain their existing quantization. Two additional tests cover hue restrictions, legacy behavior, invalid indices and conflicting native emission.

Validation: the native asset checker and all 34 art-workspace tests pass. The batch check verifies dimensions, exact green palette, binary alpha, margins, distinct frames, expansion, reduced final coverage and clear late centers. All 499 previous HD PNGs and 480 previous HD-map entries remain unchanged.

`batch-112-playback.mjs` exercises the real engine `Effect` and `AssetStore` classes with the actual native PNGs. It selects all four real frames in order, then removes the effect after about 0.286 seconds. It uses no browser. The Effect class was checked against the upstream source at the recorded reference; results and its source hash are in `batch-112-playback.json`. HD exports are validated separately. No engine, level, decal-asset or press-media changes.

Tier 2 now has 387/433 frames (89%).
