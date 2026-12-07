# Batch 145 — tex_z6_sandbag_b
Built-in imagegen from manifest prompt with original sandbag wall and palette references. Unmodified output at art-source/tex_z6_sandbag_b/raw-v1.png; final prompt in batch-145-prompt.json.
Native64×64 opaque texture, whole-image nearest-neighbour, original sandbag's9 normal palette entries, no dithering. Two torn bags with frayed cloth and dull tan sand spilling over bags below, on the same four-course staggered packing.
Native2px perimeter copied from tex_z6_sandbag to retain original edge-bag contours and packed gaps. Exact496 assignments saved in edge-cleanup.json. Interior tears/grains kept from generation. Original unchanged.
Reviewed B3×3 repeat and mixed original/B3×3 montage. Mean intensity original66.963, B63.438. No perspective, vignette, text or emissive pixels. Mixed edges use original/original boundary pixels; no claim original opposite edges are identical.
AssetStore loads both tiles without placeholders. Existing Z6 checkpoint kit already references B at weight1, verified; no kit edit.
All existing assets pass;34 workspace tests pass. Tier2 now442/450.
Scoped HD matcher/builder run; current tools omit category levels, so B uses native64×64 fallback. Existing509 HD PNGs and map/index byte-identical. Full-size raw and reproducible processing retained.

