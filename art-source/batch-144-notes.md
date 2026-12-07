# Batch 144 — tex_z5_brick_ind_b
Built-in imagegen from manifest prompt with original industrial brick and palette references. Unmodified generation at art-source/tex_z5_brick_ind_b/raw-v1.png. Exact final prompt in batch-144-prompt.json.
Native64×64 opaque tile. Whole-image nearest-neighbour sampling; soot/neutral palette0–4 and dark rust8–10, no dithering. Sparse vertical rust drips on near-black brick. No emissive pixels, no bright orange, text or fixtures.
Existing course phase,16px running-bond joint lattice and perimeter matched to tex_z5_brick_ind. Exact936 native reference assignments in mortar-and-edge-cleanup.json. Original unchanged. Mixed transitions use the same edge pixels as original/original; no claim original opposite edges are identical.
Reviewed B3×3 repeat and mixed original/B3×3 montage. Darkness remains consistent: mean intensity original26.518, B25.754. All material lighting stays flat.
AssetStore loads both actual tiles without placeholders. Existing Z5 kits already reference B in catwalk(weight1) and furnace hall(weight2), verified; no kit edit required.
All existing assets pass;34 workspace tests pass. Tier2 now441/450.
Scoped HD matcher and builder run; current tools omit category levels, so B remains native64×64. Existing509 HD PNGs and map/index byte-identical. Full-size raw and all processing retained.

