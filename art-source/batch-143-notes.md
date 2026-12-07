# Batch 143 — tex_z4_subway_c
Built-in imagegen tile from manifest prompt with existing subway A and palette references. Unmodified output at art-source/tex_z4_subway_c/raw-v1.png. Exact final prompt in batch-143-prompt.json.
Native64×64 opaque texture. Whole-image nearest-neighbour sampling, original subway tile's normal palette, no dithering or emission. Cleaner cream tile faces with a matte maroon second course, one chipped/missing ceramic patch exposing grey cement in lower-left white course.
Native running-bond grout/perimeter matched to original:32×16 tiles, alternate16px offsets, two-texel vertical joints and horizontal course lines. Exact614 reference assignments saved in grout-and-edge-cleanup.json. Original unchanged.
Reviewed C3×3 repeat and mixed A/C3×3 montage. Same ceramic cream and maroon hues, fewer grime patches as specified. No text, deep holes, perspective, spotlight or glow. Cleaner surface has higher mean intensity than A (142.791 vs129.948). Mixed boundaries use original A/A edge pixels; no claim original opposite edges are identical.
AssetStore loads both actual tiles with no placeholder. Existing Z4 platform accent already references C at weight1, verified; no kit edit.
All existing assets pass;34 workspace tests pass. Tier2 now440/450.
Scoped HD matcher/builder run; category levels currently omitted, so C uses native64×64 fallback. Existing509 HD PNGs and map/index byte-identical. Full-resolution source and reproducible processing retained.

