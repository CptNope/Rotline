# Batch 107 — six debris pieces

Completed Tier 2 `fx_gibs`, six separate physics pieces in manifest order: bone, meat, hand, jaw, rib, eyeball. These files are not an animation sequence. Native canvases are 16×16; HD canvases are 64×64.

Generated one sheet using built-in image_gen. The unmodified source is `fx_gibs/raw.png`; the full original prompt, negative and manifest-specific clarification are in `batch-107-prompts.json`. The generic animation wording in the job prompt is superseded by the asset note specifying separate pieces.

Run `node art-source/batch-107-process.mjs` to reproduce the native sprites. Six horizontal source regions are isolated, magenta is keyed, each piece is fitted proportionally within 12×12 pixels and centered in its 16×16 canvas. Sampling uses nearest-neighbour, exact palette quantization and no dithering. Alpha is binary. The pieces retain clear margins and use no fullbright colours.

Run `node tools/hd-match.mjs --only fx_gibs`, `node art-source/batch-107-hd-crops.mjs`, then `node tools/build-hd.mjs`. Reviewed crop scores: 0.139, 0.103, 0.173, 0.180, 0.169, 0.131. All six crops are locked. No HD PNG was edited by hand.

Validation: asset checker passes; all 30 workspace tests pass. The batch check verifies canvas sizes, exact palette, binary alpha, empty margins, six distinct files at each resolution, no fullbright pixels, all 479 previous HD PNGs and all 460 previous HD-map entries. Native and HD silhouettes were inspected against both dark and light backgrounds. No engine or level changes.

Tier 2 now has 369/433 frames (85%).
