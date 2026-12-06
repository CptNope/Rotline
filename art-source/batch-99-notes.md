# Rotline art batch 99

Two Tier 2 environmental props: prp_floodlight (64x128), a lit rectangular lamp on a connected three-foot tripod, and prp_wire (128x64), a low wide razor-wire coil. Both IDs already appear in the appropriate quarantine and military-camp Scavenge room kits. No game-code, level, manifest or asset-ID changes.

Built-in image_gen generated both props with the palette swatch as a colour reference. The first wire source met the bottom edge; a targeted framing edit completed the coil's lower outline and added magenta margins. All three generated images are retained unmodified in art-source/prp_floodlight/raw.png, art-source/prp_wire/raw-attempt1.png and art-source/prp_wire/raw.png. Exact prompts, framing edit and generated filenames: batch-99-prompts.json.

Native processing: magenta key, nearest-neighbour resizing, no-dither palette quantisation, binary alpha and bottom-centre placement. Figure proportions are preserved with side margins. The floodlight has 206 fullbright native lens pixels; housing, mast, braces and feet are non-emissive. The wire uses no fullbright colours and retains open loop interiors, connected thick linework, barbs and complete ends. Crop boxes, lamp mask and placement metadata: batch-99-processing.json. Rebuild native sprites with node art-source/batch-99-process.mjs.

Automatic matching accepted both. The exact source bounds are locked by node art-source/batch-99-hd-crops.mjs to preserve complete outlines and bottom anchors, with source scores recomputed using the matcher's neighbour-tolerant method: floodlight 0.159 and wire 0.132. node tools/build-hd.mjs creates 256x512 and 512x256 versions. No HD PNG is edited by hand.

Validation: node tools/check-assets.mjs passes; Tier 1 151/151, Tier 2 345/433 (80%), Tier 3 29/76. npm test passes all 28 tests. Native and HD exact-palette, binary-alpha, dimensions and bottom-anchor checks pass. Emission stays in the floodlight lens area; wire is non-emissive. Both resolutions reviewed together for full tripod feet, complete wire ends and readable open loops. All 459 previous HD PNGs rebuild byte-identically to baseline 3667a83704fb7e30f97991d9952baa0c397b3cd0, and all 441 prior map entries remain unchanged. Detailed results: batch-99-hd-check.json. Existing review/seam entries remain outside this batch; the generated report is local-only.

The delivery ZIP includes both native/HD props, all three source images, exact prompts, processing and crop scripts, mappings, checks and comparison previews.
