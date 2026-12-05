# Rotline art batch 93

Two Tier 2 props: prp_lamp_broken (64x128), a snapped and bent street lamp with a hanging unlit head, and prp_hydrant (64x64), a peeling red fire hydrant. Original unmarked designs with non-emissive materials.

Built-in image_gen produced2 original unmodified raw.png sources, saved in the corresponding art-source folders. Exact prompts and reference roles are in batch-93-prompts.json. The lamp uses the existing prp_lamp/raw.png as a design/style reference; the hydrant uses only the palette swatch.

Native pipeline: key magenta, nearest-neighbour fit with side margins and canvas-height-minus4 maximum height, fixed-palette quantisation without dithering, bottom anchoring and binary alpha. Low-chroma material uses neutral0..7; other material uses non-emissive0..34. Lamp occupies60x124 pixels, hydrant45x60. Both touch the bottom row and use0 fullbright pixels. Source bounds, scale and HD matches are in batch-93-processing.json.

HD matches accepted: lamp0.136, hydrant0.124. Automatic build generated256x512 lamp and256x256 hydrant exports from their original raws. Every pre-existing map entry retained. All pre-existing HD files rebuilt byte-identically to remote baseline152b9c86ab10f87f223a0f3a77d3ea3306a71354; no baseline file lost. Only2 new PNGs plus generated index/report changed. No HD image edited by hand. Existing seam warnings/review entries unchanged.

Validation: npm run check:assets passes; tier1 151/151, tier2 326/422 (77%), tier3 29/76. Both resolutions pass dimensions, exact palette, binary alpha and zero-fullbright checks. Preview reviewed for complete lamp head/cable, readable broken shaft, stable base, dark lens and recognisable hydrant caps. Both asset IDs are already referenced in appropriate Scavenge zone kits; no game-code changes required.

The ZIP includes standard/HD PNGs, original raws, exact built-in prompts, native processing script, crop metadata, checks and comparison preview. No game code changed.

