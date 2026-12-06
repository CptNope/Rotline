# Batch 111 — acid projectile

Completed Tier 2 `fx_acid_spit`, two wobbling airborne acid-glob phases, 16×16 native and 64×64 HD. Both native occupied rectangles are 10×10 at the same canvas position. The outline changes by 18 texels and 59 total native texels differ between frames. The review GIF approximates the projectile's 12 fps animation with alternating 80/90 ms delays.

Generated one two-cell sheet using built-in image_gen. The unmodified source is `fx_acid_spit/raw.png`; the original prompt, negative and production directions are in `batch-111-prompts.json`.

Run `node art-source/batch-111-process.mjs` to reproduce the native sprites. Both cells retain a shared square scale and center origin; neither glob is independently enlarged or recentered. Magenta is keyed out, sampling is nearest-neighbour, alpha is binary and palette quantization uses no dithering. The rim uses green indices 19–21; the luminous body and lime shine use fullbright indices 38–39. Native occupied areas are 78/80 texels, of which 47/48 are emissive.

Run `node tools/hd-match.mjs --only fx_acid_spit`, `node art-source/batch-111-hd-crops.mjs`, then `node tools/build-hd.mjs`. Source bounds are mapped through the same cell transform. The existing `normalPalette` setting keeps dull HD samples in green indices 19–21 while standard glow handling is retained. Reviewed source scores: 0.147 and 0.145. No HD PNG was edited by hand.

Validation: native asset checker and all 32 art-workspace tests pass. The batch check verifies dimensions, binary alpha, green-only palette, emissive coverage, clear margins, fixed origin, distinct outlines and consistent mass. All 497 previous HD PNGs and 478 previous HD-map entries remain unchanged.

`batch-111-playback.mjs` overlays the new files into an isolated capture checkout and drives the real game through its capture director. In a controlled fixture, `World.enemyAttack` creates a real `enm_spitter` projectile; normal game updates move it toward the player and select both animation phases. Both textures are real 16×16 art with 64×64 detail loaded, not placeholders. The check reports no page errors. The recorded runtime baseline is `66dca61ad508675751e070ce130669aa65ede3d6`; this is gameplay validation, not a replacement press capture. Results are in `batch-111-playback.json`. No engine, level or press-media changes.

Tier 2 now has 383/433 frames (88%).
