# Batch 149 — dented medical cabinet wall

Adds `tex_z3_cabinet`, a fully opaque wall of four closed, dented steel medical cabinets. Cool grey doors, dark recessed pulls, small hinges, restrained rust and khaki grime follow the hospital material palette. Cabinet joints fall on the 32px grid. There are no generated labels, green wall paint or glow pixels.

Created with the built-in image generation tool. The unmodified 1254×1254 raw and exact generation prompt are included. The reproducible native process downsamples the entire image to 64×64 with nearest-neighbour, locks it to palette indices 0–34 without dithering, and copies opposing perimeter texels to remove wrap discontinuities (128 assignments, 127 unique texels).

The standard scoped HD matcher selected the raw with crop [0,0,1249,1249], score 0.072 and seam score 0.25. The 256×256 HD version is cut from that source with the existing builder. Native and HD 3×3 previews were reviewed; the complete outer joints remain and this tile has no HD seam diagnostic. All 511 earlier HD PNGs and previous HD metadata entries are unchanged.

The existing Z3 office accent reference (weight 3) and surgery accent reference (weight 1) already use this asset, so no kit code change was needed. Actual AssetStore loading succeeds without placeholders. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 33/77; Tier 2 remains 443/450.
