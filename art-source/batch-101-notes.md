# Rotline art batch 101

Tier 2 Hive props: two 64x64 frames for prp_hive_pod, a closed leathery pod with a shifting interior bulge, and one 64x128 prp_hive_stalk with glowing cap patches and underside gills. Both IDs already appear in the appropriate Bloom Scavenge room kits. No game-code, level, manifest or asset-ID changes.

Built-in image_gen produced one two-cell pod strip and one stalk image, using the palette swatch as the colour reference. The unmodified originals are art-source/prp_hive_pod/raw.png and art-source/prp_hive_stalk/raw.png. Exact prompts, reference roles and generated filenames: batch-101-prompts.json. Complete tops and root tips have source margins; no framing correction was necessary.

Native pipeline: magenta key, nearest-neighbour resampling, no-dither palette quantisation, binary alpha and bottom anchoring. The pod states share a common source sampling extent and scale; membrane folds and the side bulge change while rooted bases retain the same overall alignment. Both pod frames are non-emissive. The stalk has 211 fullbright native pixels confined to the cap's green gills and patches; stem and roots stay muted. Source transforms, cap mask and placement metadata: batch-101-processing.json. Reproduce with node art-source/batch-101-process.mjs.

Run node tools/hd-match.mjs --only prp_hive_pod and --only prp_hive_stalk, then node art-source/batch-101-hd-crops.mjs for exact registered source crops. Recomputed neighbour-tolerant source scores are 0.126, 0.126 and 0.125, all accepted. node tools/build-hd.mjs creates two 256x256 pod states and one 256x512 stalk. No HD PNG is edited by hand.

Validation: node tools/check-assets.mjs passes; Tier 1 151/151, Tier 2 352/433 (81%), Tier 3 29/76. Workspace npm test passes all 28 tests. Native/HD dimensions, exact palette, binary alpha, bottom anchors and emission checks pass. Pod states are distinct in both resolutions, non-emissive, and their preview GIF decodes as two frames. Stalk fullbright colours are green and confined to the cap region. Both versions reviewed together for readable folds, complete root tips and a visible pulse. All 465 pre-existing HD PNGs rebuild byte-identically to baseline ed495b978d49120dbf974e2626df4ace89c864e9; all 447 prior map entries remain unchanged. Detailed results: batch-101-hd-check.json. Existing review/seam entries remain outside this batch; the generated report is local-only.

The ZIP includes native/HD assets, both original source images, exact prompts, reproducible processing/crop scripts, mappings, checks and animated/static previews.
