# Batch 110 — flame stream

Completed Tier 2 `fx_flame_stream`, four phases of an airborne fireball, 32×32 native and 128×128 HD. Unlike the ground-fire loop, these sprites retain transparent margins on every side and a fixed center origin. The preview runs at the game's flame-stream rate of 20 fps.

Generated one sheet using built-in image_gen. The unmodified source is `fx_flame_stream/raw.png`; the complete original prompt, negative and production directions are in `batch-110-prompts.json`.

Run `node art-source/batch-110-process.mjs` to reproduce the native sprites. Every cell uses the same square scale and origin, without independently resizing or centering each fireball. Perimeter curls and interior yellow lobes move between frames; native occupied areas are 439, 463, 444 and 433 pixels. Nearest-neighbour sampling and no-dither quantization use only warm rust r3–r5 and emissive x0–x2. The bright body and core glow, while dull outer tips retain rust colours.

Run `node tools/hd-match.mjs --only fx_flame_stream`, `node art-source/batch-110-hd-crops.mjs`, then `node tools/build-hd.mjs`. Source bounds map through the shared cell transform, preserving scale and origin. The existing `normalPalette` restriction keeps non-emissive HD samples in indices 11–13; standard glow handling is retained. Reviewed source scores: 0.107, 0.106, 0.101, 0.105. No HD PNG was edited by hand.

Validation: native asset checker passes. The repository test suite at capture baseline `66dca61ad508675751e070ce130669aa65ede3d6` passes 115 tests, with one raw-source existence test skipped because the isolated checkout excludes raw sources. All 228 source-map raw files were checked separately in the art workspace. The batch check verifies dimensions, binary alpha, warm palette, glow coverage, clear margins, distinct frames, consistent mass and all four silhouette transitions including wraparound. All 493 previous HD PNGs and 474 prior HD-map entries remain unchanged. Native/HD strips and the looping preview were inspected. The new effect was also verified in the real-game `s05_underline` flamethrower capture. The affected press screenshot and trailer are refreshed through the repository's capture scripts in a separate media commit. No engine changes; the concurrent decals merge is preserved.

Tier 2 now has 381/433 frames (88%).
