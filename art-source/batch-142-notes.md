# Batch 142 — tex_z3_tile_c
Built-in imagegen tile from manifest prompt plus original hospital tile and palette references. Unmodified generation saved at art-source/tex_z3_tile_c/raw-v1.png. Exact production prompt in batch-142-prompt.json.
Native64×64 opaque texture, whole-image nearest-neighbour sampling, original hospital tile's8 normal palette entries, matte band15–17, no dithering. Four-by-four16px ceramic tile grid, second row olive-green stripe. Two generated hairline-cracked white tiles reviewed in native/enlarged previews.
Native grout lattice and perimeter copied from tex_z3_tile (615 assignments) to preserve tile scale, stripe boundary and existing A/C adjacency. Exact assignments in grout-and-edge-cleanup.json. No change to original tile. Mixed boundary uses the original A/A edge transition; no claim of identical opposite edges in A.
Reviewed3×3 C repeat and mixed original/C montage for band continuity and tone. Mean intensity original151.468, C149.999. No text, blood, holes or emissive pixels.
AssetStore loads both real tiles, no placeholders. Current Z3 kits already reference C at weight1 in corridor, ward and office; verified, no kit changes.
All existing assets pass;34 workspace tests pass. Tier2 now439/450.
Scoped HD matcher and builder run. Current tools omit category levels, so C stays native64×64. Existing509 HD PNGs and map/index preserved byte-for-byte. Full-size raw and reproducible processing retained.

