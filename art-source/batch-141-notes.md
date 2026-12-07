# Batch 141 — tex_z2_retaining_b
Built-in imagegen tile from the manifest prompt with existing retaining wall and palette references. Unmodified output preserved as art-source/tex_z2_retaining_b/raw-v1.png; final prompt in batch-141-prompt.json.
Native64×64 opaque texture, whole-image nearest-neighbour sampling, normal palette0–34 quantisation without dithering. Concrete with vertical water stains, no pipe or hole. Existing two-panel slab scale preserved.
Native perimeter and horizontal slab joints at y0/32/63 matched to tex_z2_retaining. Exact314 reference assignments saved in edge-and-joint-cleanup.json. No alteration to original retaining tile. Mixed A/B boundary pixels therefore match the original A/A transition; no claim that original opposite edges are identical.
Reviewed B3×3 repeats and alternating original/B3×3 montage for scale, tone and alignment. No perspective or lighting falloff.
AssetStore loads both original and B without placeholders. Current Z2 roadway kit already references B at weight1, verified; no kit changes.
All existing assets pass;34 workspace tests pass. Tier2 now438/450.
Scoped HD matcher and builder run. Category levels currently excluded by tools, so B uses native64×64 fallback. Existing509 HD PNGs and map/index preserved byte-for-byte. Raw and reproducible processing retained for future HD support.

