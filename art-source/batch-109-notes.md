# Batch 109 — ground fire loop

Completed Tier 2 `fx_fire_loop`, four flickering ground-flame frames, 64×64 native and 256×256 HD. The review GIF plays at eight frames per second and includes the last-to-first transition.

Generated one sheet using built-in image_gen. The unmodified source is `fx_fire_loop/raw.png`; the complete original prompt, negative and production directions are in `batch-109-prompts.json`.

Run `node art-source/batch-109-process.mjs` to reproduce the native sprites. Every source cell uses the same square scale and shared source baseline, with no independent frame fitting. Each flame touches the bottom row while retaining top/side margins. Tongues move left, center, right and back toward left; occupied native areas are 1068, 1064, 1083 and 1047 pixels. There is no growth/fade phase or sudden scale change.

Nearest-neighbour sampling and no-dither quantization use only warm rust r3–r5 and emissive x0–x2. Orange/yellow cores glow; dull outer edges retain rust colours. The existing `normalPalette` setting restricts HD non-emissive samples to indices 11–13, with standard glow handling retained.

Run `node tools/hd-match.mjs --only fx_fire_loop`, `node art-source/batch-109-hd-crops.mjs`, then `node tools/build-hd.mjs`. Native occupied rectangles map back through the common source transform so the HD positions and ground anchor agree. Reviewed source scores: 0.092, 0.091, 0.098, 0.092. No HD PNG was edited by hand.

Validation: asset checker passes; all 32 workspace tests pass. The batch check verifies dimensions, binary alpha, warm palette, glow coverage, bottom anchors, clear top/side margins, distinct frames, consistent flame mass and all four silhouette transitions including wraparound. All 489 previous HD PNGs and 470 prior HD-map entries remain unchanged. Native/HD strips and the looping preview were inspected. No engine or zone-kit changes.

Tier 2 now has 377/433 frames (87%).
