# Batch 106 — electrical breaker

Completed Tier 2 `int_switch_breaker`: off and on-with-sparks interaction states, 64×64 native and 256×256 HD. The preview GIF alternates the states for review.

Generated frame 1 only using built-in image_gen, following the manifest note. The unmodified source is `int_switch_breaker/raw.png`; the complete original prompt, negative and production directions are in `batch-106-prompts.json`.

Run `node art-source/batch-106-process.mjs` to reproduce the native files. The reviewed full-square crop preserves the complete casing and surrounding concrete. Sampling uses nearest-neighbour and palette quantization without dithering or rot-green colours. Frame 2 is a hand edit of frame 1: the red grip moves up 14 native pixels, its previous position becomes dark track, and eleven small spark texels mark the contacts. Only 67 native texels change. Fullbright colours are confined to the contact sparks; the grip, casing and wall remain non-emissive. The manifest's overall glow flag is unchanged.

Run `node tools/hd-match.mjs --only int_switch_breaker`, `node art-source/batch-106-hd-crops.mjs`, then `node tools/build-hd.mjs`. The existing `variantOf` mapping carries the sparse grip-and-spark edit onto the exact off-state HD base. Reviewed source match scores: 0.116 and 0.123. No HD PNG was edited by hand.

Validation: asset checker passes; all 30 workspace tests pass. The batch check verifies dimensions, palette, full opacity, spark containment, unchanged pixels outside the switch edit, unchanged tile edges, all 477 previous HD PNGs and all 458 previous HD-map entries. Native, HD, state-toggle and 3×3 tile previews were inspected. No engine or level changes.

Tier 2 now has 363/433 frames (84%).
