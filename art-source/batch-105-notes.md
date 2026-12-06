# Batch 105 — wall button

Completed Tier 2 `int_switch_button`: dark and lit-red interaction states, 64×64 native and 256×256 HD. The preview GIF alternates the states for review.

Generated frame 1 only using built-in image_gen, as the manifest note requests. The unmodified source is `int_switch_button/raw.png`; the full original prompt, negative and production directions are in `batch-105-prompts.json`.

Run `node art-source/batch-105-process.mjs` to reproduce the native files. The source crop is chosen by the existing tile seam search, sampled with nearest-neighbour and quantized without dithering. No rot-green or fullbright colours are used on the wall or unlit button. The activated state edits only the 520 texels of the red cap. The red face brightens from b0/b1 to b2/b3; a seven-texel x0 warm highlight provides the emissive cue, since the palette has no fullbright red. Wall, mounting plate, bezel, bolts and scratches remain identical.

Run `node tools/hd-match.mjs --only int_switch_button`, `node art-source/batch-105-hd-crops.mjs`, then `node tools/build-hd.mjs`. The existing `variantOf` mapping carries the reviewed native cap edit onto the exact dark HD base. Reviewed source match scores: 0.105 and 0.164. No HD PNG was edited by hand.

Validation: asset checker passes; all 30 workspace tests pass. The batch check verifies dimensions, palette, full opacity, glow containment, unchanged pixels outside the cap, unchanged tile edges, all 475 previous HD PNGs and all 456 previous HD-map entries. Native, HD, state-toggle and 3×3 tile previews were inspected. No engine or level changes.

Tier 2 now has 361/433 frames (83%).
