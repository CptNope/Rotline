# Batch 140 — tex_z1_brick_c
Built-in imagegen from the manifest prompt and brick-A/palette references. Unmodified raw-v1.png preserved; too dark/plain beside brick A. Built-in targeted tone/wear revision raw-v2.png preserved and selected. Prompts in batch-140-prompt.json.
Whole-image nearest-neighbour to64×64. Native colour cleanup matches the generated brick-face RGB mean/deviation to existing brick A, then quantises to brick A's actual12 normal palette entries without dithering. This keeps a quieter filler surface in the existing material's colour range. Mean RGB intensity A56.078, C53.205.
Native mortar lattice and all perimeter pixels copied from existing brick A for exact alignment/adjacency compatibility. Eight8px courses,16px running-bond bricks with8px alternate offsets. Exact878 reference pixel assignments saved in mortar-and-edge-cleanup.json. No change to existing brick A.
Reviewed C3×3 repeat and alternating A/C3×3 montage. Perimeter compatibility means mixed A/C transitions use the same edge pixels as existing A/A; it does not claim existing A has identical opposite edges.
Added tex_z1_brick_c at weight1 in Z1 Scavenge corridor/street/alley wall choices. Other kits unchanged. AssetStore loads actual tile; all kit wall/accent IDs and positive weights validated against manifest roles.
All existing assets pass;34 workspace tests pass. Tier2 now437/450.
Scoped HD matcher and builder run. Current tools omit category levels, so C remains native64×64. Existing509 HD PNGs and map/index unchanged. Both full-resolution raws and all processing sources preserved.

