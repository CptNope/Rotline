# Batch 104 — boarded doorway

Completed Tier 2 `int_boards`: intact and smashed states, 64×64 native and 256×256 HD. These are interaction states; the preview GIF alternates them for review.

Generated one two-cell strip using built-in image_gen. The unmodified source is `int_boards/raw.png`; the complete original prompt, negative and production directions are in `batch-104-prompts.json`.

Run `node art-source/batch-104-process.mjs` to reproduce the opaque, nearest-neighbour, palette-locked native files. Frame 1 uses the left square. Frame 2 transfers only the dark broken-board silhouette from the right square, changing 383 native texels. All remaining wood grain, nails, concrete and jamb pixels stay exactly aligned. The opening is opaque darkness, not transparency. No fullbright colours.

Run `node tools/hd-match.mjs --only int_boards`, `node art-source/batch-104-hd-crops.mjs`, then `node tools/build-hd.mjs`. The existing `variantOf` feature retains the intact HD base and carries the sparse damage through as 4×4 texel blocks. Reviewed source match scores: 0.094 and 0.114.

Validation: asset checker passes; workspace npm test passes all 30 tests. The batch check verifies dimensions, palette, full opacity, unchanged pixels outside damage, unchanged tile edges, all 473 previous HD PNGs and all 454 previous HD-map entries. Native, HD, state-toggle and 3×3 tile previews were inspected. No engine or level changes.

Tier 2 now has 359/433 frames (83%).

