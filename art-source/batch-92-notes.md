# Rotline art batch 92

Two Tier 2 props: prp_barrier (128x64), a chipped concrete Jersey road barrier, and prp_sandbags (64x64), a waist-high staggered three-course sandbag stack. Both are front-facing, unmarked and non-emissive.

Built-in image_gen produced2 original unmodified raw.png sources, saved in the corresponding art-source folders. Exact prompts and reference roles are in batch-92-prompts.json. Only the palette swatch was supplied as a reference.

Native pipeline: key magenta, nearest-neighbour fit with side margins and60px maximum height, no-dither fixed-palette quantisation, bottom anchoring and binary alpha. Low-chroma material uses neutral0..7; other material uses non-emissive palette0..34. The wide barrier occupies124x36 pixels; the low sandbag stack60x27. Both touch the bottom row and use0 fullbright pixels. Bounds, scale and HD matches are recorded in batch-92-processing.json.

HD matcher accepted both: barrier0.194, sandbags0.159. Automatic build generated512x256 and256x256 versions directly from the original raws. All existing map entries retained. Every pre-existing HD file rebuilt byte-identically to remote baseline64aa7c23f45b01847a1d786ea6bf0393039e6ffa; no baseline file lost. Only2 new PNGs plus generated index/report changed. No HD image edited by hand. Existing seam warnings/review entries remain unchanged.

Validation: npm run check:assets passes; tier1 151/151, tier2 324/422 (77%), tier3 29/76. Native and HD dimensions, exact palette and binary alpha pass. Comparison preview reviewed for readable complete silhouettes, visible cracks and staggered bag courses. The new Scavenge kits already list both asset IDs in appropriate zones, so no kit/code changes are necessary.

The ZIP includes standard/HD PNGs, original raws, exact built-in prompts, native processing script, crop metadata, checks and comparison preview. No game code changed.

