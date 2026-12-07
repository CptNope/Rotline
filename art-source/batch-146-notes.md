# Batch 146 — tex_z7_fungus_b
Built-in imagegen from manifest prompt with original fungus and palette references. Unmodified output at art-source/tex_z7_fungus_b/raw-v1.png; final prompt in batch-146-prompt.json.
Native64×64 opaque texture: whole-image nearest-neighbour, original fungus's18 normal palette entries, no dithering. Denser overlapping shelf caps, pale matte lips, rust-brown undersides, olive tops; few short mycelium strands.
Native edge cleanup uses minimum colour-error irregular cuts within6px of each edge, copying exact original pixels outside each cut. This avoids a straight frame across the organic shapes. Exact cut paths and1059 copied assignments saved in edge-cleanup.json. Final perimeter exactly matches original. Source and original unchanged. Mixed boundary transition uses original/original edge pixels, not a claim that original opposing edges match.
Reviewed B3×3 repeat and alternating original/B3×3 montage. Mean intensity original86.877, B84.764; no emissive colours or baked spotlight.
AssetStore loads both actual tiles with no placeholders. Current Z7 kit already uses B in overgrown-street accents(weight1) and nest walls(weight2), verified; no kit changes.
All existing assets pass;34 workspace tests pass. Tier2 now443/450. The seven remaining Tier2 frames belong to previously deferred weapon pickup/projectile jobs; this batch does not alter them.
Scoped HD matcher/builder run. Category levels remains omitted by current tools, so B uses native64×64. Existing509 HD PNGs and map/index byte-identical. Full-size raw and reproducible processing retained.

