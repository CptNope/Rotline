# Rotline art batch 97

Two Tier 2 hospital props: prp_bodybag (64x64), a completely closed black body bag, and prp_gurney (64x64), an empty hospital gurney with a stained sheet and four connected caster supports. Both are original unmarked non-emissive environmental props. Their IDs already appear in the appropriate St. Agnes and quarantine Scavenge room kits; no game-code, level or manifest changes are needed.

Built-in image_gen produced one original source for each prop with the palette swatch as its colour reference. Both raws remain unmodified in art-source/prp_bodybag/raw.png and art-source/prp_gurney/raw.png. Exact generation prompts and source filenames are in batch-97-prompts.json. Reviewed complete bag corners, zipper, rails, frame supports and all four gurney wheels, with no clipping or exposed people.

Native pipeline: magenta key before nearest-neighbour resizing, no-dither palette quantisation, selective dark outlines from the source, bottom anchoring and binary alpha. Neutral material maps to neutral palette colours; all other material uses non-emissive palette entries. Both use zero fullbright colours. Crop boxes and placed bounds are in batch-97-processing.json. Rebuild native assets from the repo root with node art-source/batch-97-process.mjs.

Initial HD matcher scores: body bag 0.125, gurney 0.212, both accepted. The matcher included extra magenta below the body bag, causing a 1px HD anchor gap. Its new map entry is locked to the exact opaque source bounds recorded by native processing; the automatic HD builder then produces a bottom-anchored 256x256 image. No HD image was edited by hand. All 454 pre-existing HD PNGs rebuild byte-identically to baseline d6761e4b5e1521f9672467821d399e428e2e70d2, and all 436 prior map entries remain unchanged. Native and HD dimensions, exact palette, binary alpha, zero-fullbright and bottom-anchor checks pass. Detailed results: batch-97-hd-check.json.

Validation: node tools/check-assets.mjs passes; Tier 1 151/151, Tier 2 340/433 (79%), Tier 3 29/76. npm test passes all 28 tests. Both resolutions reviewed together. Existing HD review and seam warnings remain outside this batch; the generated report is local-only.

An earlier independent pipe-bomb ammo pickup request in this batch was rejected at output by the image service under its illicit category, request cb23a795-acf0-4932-bcce-6b29ffe490eb. No image was returned. The related three-pack was not attempted after this rejection, and neither ammo asset is counted as completed. Exact prompt and service metadata are in batch-97-rejections.json; the category is service-reported.

The local ZIP contains both native/HD props, raw sources, exact prompts, reproducible processing, crop metadata, checks, mappings and preview images.
